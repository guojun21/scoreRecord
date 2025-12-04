package main

import (
	"crypto/rand"
	"database/sql"
	"encoding/base64"
	"encoding/hex"
	"flag"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	_ "github.com/mattn/go-sqlite3"
)

var db *sql.DB
var imagesDir string

// 生成唯一 ID
func generateUniqueID() string {
	b := make([]byte, 16)
	rand.Read(b)
	return fmt.Sprintf("%d_%s", time.Now().UnixNano(), hex.EncodeToString(b[:8]))
}

// CORS Middleware
func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}


// Models
type Leader struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	Position  string    `json:"position"`
	IsDeleted int       `json:"is_deleted"`
	CreatedAt time.Time `json:"created_at"`
}

type Record struct {
	ID          int       `json:"id"`
	LeaderID    int       `json:"leader_id"`
	EventDate   string    `json:"event_date"`
	Content     string    `json:"content"`
	ScoreChange int       `json:"score_change"`
	Images      string    `json:"images"` // 逗号分隔的图片文件名列表
	CreatedAt   time.Time `json:"created_at"`
}

type RecordWithTotal struct {
	Record
	TotalScore int `json:"total_score"`
}

// Database Initialization
func initDB() {
	var err error
	
	// Determine database path
	// NFR-2: 存放在用户的应用数据目录 (Application Support) 下
	// For simplicity in dev, we can use a flag or default to local, 
	// but requirement says Application Support.
	// Let's try to get user home dir.
	homeDir, err := os.UserHomeDir()
	if err != nil {
		log.Fatal(err)
	}

	appDataDir := filepath.Join(homeDir, "Library", "Application Support", "ScoreRecordMVP")
	if err := os.MkdirAll(appDataDir, 0755); err != nil {
		log.Fatal(err)
	}
	
	dbPath := filepath.Join(appDataDir, "data.db")
	fmt.Printf("Database path: %s\n", dbPath)

	// 创建图片存储目录
	imagesDir = filepath.Join(appDataDir, "images")
	if err := os.MkdirAll(imagesDir, 0755); err != nil {
		log.Fatal(err)
	}
	fmt.Printf("Images directory: %s\n", imagesDir)

	db, err = sql.Open("sqlite3", dbPath)
	if err != nil {
		log.Fatal(err)
	}

	createLeaderTable := `
	CREATE TABLE IF NOT EXISTS leaders (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		position TEXT,
		is_deleted INTEGER DEFAULT 0,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);`

	createRecordTable := `
	CREATE TABLE IF NOT EXISTS records (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		leader_id INTEGER,
		event_date TEXT,
		content TEXT,
		score_change INTEGER,
		images TEXT DEFAULT '',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY(leader_id) REFERENCES leaders(id)
	);`

	if _, err := db.Exec(createLeaderTable); err != nil {
		log.Fatal(err)
	}
	if _, err := db.Exec(createRecordTable); err != nil {
		log.Fatal(err)
	}
}

// Handlers
func getLeaders(c *gin.Context) {
	rows, err := db.Query("SELECT id, name, position, is_deleted, created_at FROM leaders WHERE is_deleted = 0 ORDER BY created_at DESC")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var leaders []Leader
	for rows.Next() {
		var l Leader
		if err := rows.Scan(&l.ID, &l.Name, &l.Position, &l.IsDeleted, &l.CreatedAt); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		leaders = append(leaders, l)
	}
	// Return empty list instead of null if empty
	if leaders == nil {
		leaders = []Leader{}
	}
	c.JSON(http.StatusOK, leaders)
}

func createLeader(c *gin.Context) {
	var input struct {
		Name     string `json:"name" binding:"required"`
		Position string `json:"position"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result, err := db.Exec("INSERT INTO leaders (name, position) VALUES (?, ?)", input.Name, input.Position)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	id, _ := result.LastInsertId()
	c.JSON(http.StatusOK, gin.H{"id": id, "name": input.Name, "position": input.Position})
}

func deleteLeader(c *gin.Context) {
	id := c.Param("id")
	// Soft delete
	if _, err := db.Exec("UPDATE leaders SET is_deleted = 1 WHERE id = ?", id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "deleted"})
}

func getRecords(c *gin.Context) {
	leaderID := c.Query("leader_id")
	if leaderID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "leader_id is required"})
		return
	}

	// Fetch records sorted by date (ASC) first to calculate cumulative score accurately, 
	// or we can calculate on the fly. 
	// Requirement says: "Table view: sort by date DESC", "Chart view: cumulative score".
	// Let's fetch all records ASC, calculate running total, then reverse for table if needed or let frontend handle sorting.
	// Actually, the requirements say "Table... Sort: Date DESC". 
	// Let's just return raw records and let frontend do the sorting/cumulative math? 
	// "FR-2.2 Real-time calculation: backend needs to recalculate current total score".
	// "FR-3.2 Chart: ... cumulative score as coordinate point".
	
	// Let's return the records with cumulative totals attached.
	rows, err := db.Query("SELECT id, leader_id, event_date, content, score_change, COALESCE(images, '') as images, created_at FROM records WHERE leader_id = ? ORDER BY event_date ASC, created_at ASC", leaderID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var result []RecordWithTotal
	runningTotal := 0
	
	for rows.Next() {
		var r Record
		if err := rows.Scan(&r.ID, &r.LeaderID, &r.EventDate, &r.Content, &r.ScoreChange, &r.Images, &r.CreatedAt); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		runningTotal += r.ScoreChange
		result = append(result, RecordWithTotal{
			Record:     r,
			TotalScore: runningTotal,
		})
	}

	if result == nil {
		result = []RecordWithTotal{}
	}
	
	c.JSON(http.StatusOK, gin.H{
		"records": result,
		"current_total_score": runningTotal,
	})
}

func createRecord(c *gin.Context) {
	var input struct {
		LeaderID    int      `json:"leader_id" binding:"required"`
		EventDate   string   `json:"date"` // 支持 datetime-local 格式 (2006-01-02T15:04:05)
		Content     string   `json:"content" binding:"required"`
		ScoreChange int      `json:"score" binding:"required"`
		Images      []string `json:"images"` // base64 编码的图片数组
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// If date is empty, use current datetime with seconds
	if input.EventDate == "" {
		input.EventDate = time.Now().Format("2006-01-02T15:04:05")
	}

	// 保存图片并获取文件名列表
	var imageNames []string
	for _, imgData := range input.Images {
		fileName, err := saveBase64Image(imgData)
		if err != nil {
			log.Printf("Failed to save image: %v", err)
			continue
		}
		imageNames = append(imageNames, fileName)
	}
	imagesStr := strings.Join(imageNames, ",")

	res, err := db.Exec("INSERT INTO records (leader_id, event_date, content, score_change, images) VALUES (?, ?, ?, ?, ?)",
		input.LeaderID, input.EventDate, input.Content, input.ScoreChange, imagesStr)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	id, _ := res.LastInsertId()

	// Calculate new total
	var newTotal int
	err = db.QueryRow("SELECT SUM(score_change) FROM records WHERE leader_id = ?", input.LeaderID).Scan(&newTotal)
	if err != nil {
		// handle NULL if no records (shouldn't happen since we just inserted)
		newTotal = 0
	}

	c.JSON(http.StatusOK, gin.H{
		"id":                  id,
		"current_total_score": newTotal,
		"images":              imageNames,
	})
}

// 保存 base64 图片到文件
func saveBase64Image(data string) (string, error) {
	// 移除 data:image/xxx;base64, 前缀
	parts := strings.SplitN(data, ",", 2)
	var base64Data string
	var ext string

	if len(parts) == 2 {
		// 解析 MIME 类型获取扩展名
		mimeType := parts[0]
		base64Data = parts[1]

		if strings.Contains(mimeType, "png") {
			ext = ".png"
		} else if strings.Contains(mimeType, "gif") {
			ext = ".gif"
		} else if strings.Contains(mimeType, "webp") {
			ext = ".webp"
		} else {
			ext = ".jpg"
		}
	} else {
		base64Data = data
		ext = ".jpg"
	}

	// 解码 base64
	decoded, err := base64.StdEncoding.DecodeString(base64Data)
	if err != nil {
		return "", err
	}

	// 生成唯一文件名
	fileName := generateUniqueID() + ext
	filePath := filepath.Join(imagesDir, fileName)

	// 写入文件
	if err := os.WriteFile(filePath, decoded, 0644); err != nil {
		return "", err
	}

	return fileName, nil
}

// 上传单张图片
func uploadImage(c *gin.Context) {
	var input struct {
		Image string `json:"image" binding:"required"` // base64 编码的图片
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	fileName, err := saveBase64Image(input.Image)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save image"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"filename": fileName})
}

// 获取图片
func getImage(c *gin.Context) {
	filename := c.Param("filename")

	// 安全检查：防止路径遍历攻击
	if strings.Contains(filename, "..") || strings.Contains(filename, "/") {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid filename"})
		return
	}

	filePath := filepath.Join(imagesDir, filename)

	// 检查文件是否存在
	if _, err := os.Stat(filePath); os.IsNotExist(err) {
		c.JSON(http.StatusNotFound, gin.H{"error": "Image not found"})
		return
	}

	// 读取文件
	file, err := os.Open(filePath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read image"})
		return
	}
	defer file.Close()

	// 确定 Content-Type
	ext := strings.ToLower(filepath.Ext(filename))
	var contentType string
	switch ext {
	case ".png":
		contentType = "image/png"
	case ".gif":
		contentType = "image/gif"
	case ".webp":
		contentType = "image/webp"
	default:
		contentType = "image/jpeg"
	}

	c.Header("Content-Type", contentType)
	c.Header("Cache-Control", "public, max-age=31536000") // 缓存一年
	io.Copy(c.Writer, file)
}

func updateRecord(c *gin.Context) {
	id := c.Param("id")
	
	var input struct {
		EventDate   *string `json:"event_date"`   // 支持 datetime-local 格式
		Content     *string `json:"content"`      // 事件内容
		ScoreChange *int    `json:"score_change"` // 分数变化
		Images      *string `json:"images"`       // 逗号分隔的图片文件名
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 至少需要一个字段
	if input.EventDate == nil && input.Content == nil && input.ScoreChange == nil && input.Images == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "at least one field is required"})
		return
	}

	// 动态构建 SQL
	var updates []string
	var args []interface{}
	
	if input.EventDate != nil {
		updates = append(updates, "event_date = ?")
		args = append(args, *input.EventDate)
	}
	if input.Content != nil {
		updates = append(updates, "content = ?")
		args = append(args, *input.Content)
	}
	if input.ScoreChange != nil {
		updates = append(updates, "score_change = ?")
		args = append(args, *input.ScoreChange)
	}
	if input.Images != nil {
		updates = append(updates, "images = ?")
		args = append(args, *input.Images)
	}
	
	args = append(args, id)
	query := fmt.Sprintf("UPDATE records SET %s WHERE id = ?", joinStrings(updates, ", "))
	
	result, err := db.Exec(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "record not found"})
		return
	}

	// 获取更新后的记录所属 leader_id，重新计算总分
	var leaderID int
	err = db.QueryRow("SELECT leader_id FROM records WHERE id = ?", id).Scan(&leaderID)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"status": "updated", "id": id})
		return
	}

	var newTotal sql.NullInt64
	err = db.QueryRow("SELECT SUM(score_change) FROM records WHERE leader_id = ?", leaderID).Scan(&newTotal)
	total := 0
	if newTotal.Valid {
		total = int(newTotal.Int64)
	}

	c.JSON(http.StatusOK, gin.H{"status": "updated", "id": id, "current_total_score": total})
}

// 辅助函数：连接字符串
func joinStrings(strs []string, sep string) string {
	if len(strs) == 0 {
		return ""
	}
	result := strs[0]
	for i := 1; i < len(strs); i++ {
		result += sep + strs[i]
	}
	return result
}

func main() {
	port := flag.String("port", "58231", "Port to run the server on")
	flag.Parse()

	initDB()
	
	r := gin.Default()
	
	// CORS configuration
	r.Use(CORSMiddleware())

	api := r.Group("/api")
	{
		api.GET("/leaders", getLeaders)
		api.POST("/leaders", createLeader)
		api.DELETE("/leaders/:id", deleteLeader)

		api.GET("/records", getRecords)
		api.POST("/records", createRecord)
		api.PUT("/records/:id", updateRecord)

		// 图片相关
		api.POST("/images", uploadImage)
		api.GET("/images/:filename", getImage)
	}

	fmt.Printf("Server starting on port %s...\n", *port)
	if err := r.Run(":" + *port); err != nil {
		log.Fatal(err)
	}
}

