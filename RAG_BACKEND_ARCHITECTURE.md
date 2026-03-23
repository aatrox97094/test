# RAG后端架构：Spring Boot vs Flask实现

## 📋 目录
1. [当前实现：Spring Boot架构](#当前实现spring-boot架构)
2. [Spring Boot封装方式](#spring-boot封装方式)
3. [Flask实现方案](#flask实现方案)
4. [代码对比](#代码对比)

---

## 🏗️ 当前实现：Spring Boot架构

### 项目当前使用技术栈
- **后端框架**：Spring Boot 3.2.0
- **ORM框架**：MyBatis
- **数据库**：MySQL 8.0
- **架构模式**：MVC三层架构（Controller → Service → Mapper）

---

## 📦 Spring Boot封装方式

### 1. 三层架构设计

```
┌─────────────────────────────────────────┐
│          Controller 层（REST API）       │
│  ArticleController.java                 │
│  - 接收HTTP请求                         │
│  - 参数验证                             │
│  - 返回JSON响应                         │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│          Service 层（业务逻辑）          │
│  ArticleServiceImpl.java                │
│  - 业务逻辑处理                         │
│  - 数据转换（Entity → DTO）             │
│  - 调用Mapper层                         │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│          Mapper 层（数据访问）           │
│  ArticleInfoMapper.java                 │
│  ArticleInfoMapper.xml (SQL映射)        │
│  - 数据库查询                           │
│  - SQL执行                              │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│               MySQL 数据库                │
│  - article_info（文章信息表）            │
│  - article_content（文章内容表）         │
│  - tag（标签表）                         │
│  - article_tag（文章标签关联表）         │
└──────────────────────────────────────────┘
```

### 2. 代码实现示例

#### 2.1 Controller层（REST API端点）

```java
@RestController
@CrossOrigin
@RequestMapping("/article")
@Tag(name = "文章管理", description = "文章管理接口")
public class ArticleController {
    
    private final ArticleService articleService;
    
    // 根据标题搜索文章
    @GetMapping(value = "/search/title")
    public Result<List<ArticleListResponse>> searchArticlesByTitle(
            @RequestParam String title) {
        try {
            List<ArticleListResponse> articles = 
                articleService.searchArticlesByTitle(title);
            if (articles != null) {
                return Result.success(articles);
            } else {
                return Result.fail(500, "搜索失败");
            }
        } catch (Exception e) {
            e.printStackTrace();
            return Result.fail(500, "服务器内部错误");
        }
    }
    
    // 根据内容搜索文章
    @GetMapping(value = "/search/content")
    public Result<List<ArticleListResponse>> searchArticlesByContent(
            @RequestParam String content) {
        // 类似实现...
    }
    
    // 根据标签ID搜索文章
    @GetMapping(value = "/search/tagId")
    public Result<List<ArticleListResponse>> searchArticlesByTagId(
            @RequestParam Integer tagId) {
        // 类似实现...
    }
}
```

**特点**：
- `@RestController`：自动将返回对象序列化为JSON
- `@GetMapping`：HTTP GET请求映射
- `@RequestParam`：获取请求参数
- 统一异常处理和响应封装

#### 2.2 Service层（业务逻辑）

```java
@Service
public class ArticleServiceImpl implements ArticleService {
    
    @Autowired
    private ArticleInfoMapper articleInfoMapper;
    
    @Autowired
    private TagService tagService;
    
    @Override
    public List<ArticleListResponse> searchArticlesByTitle(String title) {
        try {
            if (title == null || title.trim().isEmpty()) {
                return null;
            }
            // 1. 调用Mapper层查询数据库
            List<ArticleInfo> articles = 
                articleInfoMapper.searchByTitle(title.trim());
            
            // 2. 数据转换：Entity → DTO
            return buildArticleListResponse(articles);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }
    
    @Override
    public List<ArticleListResponse> searchArticlesByTagId(Integer tagId) {
        try {
            if (tagId == null) {
                return null;
            }
            // 通过标签关联查询文章
            List<ArticleInfo> articles = 
                articleInfoMapper.findByTagId(tagId);
            return buildArticleListResponse(articles);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }
    
    // 数据转换方法
    private List<ArticleListResponse> buildArticleListResponse(
            List<ArticleInfo> articles) {
        // 将ArticleInfo实体转换为ArticleListResponse DTO
        // 包含：文章信息、作者信息、标签列表、摘要等
        // ...
    }
}
```

**特点**：
- `@Service`：Spring服务层注解
- `@Autowired`：依赖注入
- 业务逻辑封装
- 数据转换和组装

#### 2.3 Mapper层（数据访问）

**Java接口**：
```java
@Mapper
public interface ArticleInfoMapper {
    // 根据标题搜索
    List<ArticleInfo> searchByTitle(String title);
    
    // 根据内容搜索
    List<ArticleInfo> searchByContent(String content);
    
    // 根据作者搜索
    List<ArticleInfo> searchByAuthor(String authorName);
    
    // 根据标签ID查询文章
    List<ArticleInfo> findByTagId(Integer tagId);
}
```

**MyBatis XML映射**：
```xml
<!-- ArticleInfoMapper.xml -->
<mapper namespace="com.upc.springbootdemo.mapper.ArticleInfoMapper">
    
    <!-- 根据标题搜索文章 -->
    <select id="searchByTitle" resultMap="ArticleInfoResultMap">
        SELECT ai.*, 
               u.user_id as author_user_id, 
               u.user_name as author_user_name,
               u.user_email as author_user_email,
               u.user_photo as author_user_photo,
               u.is_manager as author_is_manager
        FROM article_info ai
        LEFT JOIN user u ON ai.user_id = u.user_id
        WHERE ai.state = 0 
          AND ai.title LIKE CONCAT('%', #{title}, '%')
        ORDER BY ai.article_id DESC
    </select>
    
    <!-- 根据内容搜索文章 -->
    <select id="searchByContent" resultMap="ArticleInfoResultMap">
        SELECT ai.*, u.*
        FROM article_info ai
        LEFT JOIN user u ON ai.user_id = u.user_id
        LEFT JOIN article_content ac ON ai.article_id = ac.article_id
        WHERE ai.state = 0 
          AND ac.content LIKE CONCAT('%', #{content}, '%')
        ORDER BY ai.article_id DESC
    </select>
    
    <!-- 根据标签ID查询文章（多表关联） -->
    <select id="findByTagId" resultMap="ArticleInfoResultMap">
        SELECT DISTINCT ai.*, u.*
        FROM article_info ai
        LEFT JOIN user u ON ai.user_id = u.user_id
        INNER JOIN article_tag at ON ai.article_id = at.article_id
        WHERE ai.state = 0 
          AND at.tag_id = #{tagId}
        ORDER BY ai.article_id DESC
    </select>
</mapper>
```

**特点**：
- `@Mapper`：MyBatis映射器注解
- XML SQL映射：灵活编写复杂SQL
- 结果映射：自动将SQL结果映射到Java对象
- 支持JOIN查询、多表关联

### 3. 数据库配置

**application.yml**：
```yaml
spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    username: root
    password: your_password
    url: jdbc:mysql://localhost:3306/database_name

mybatis:
  mapper-locations: classpath:mapper/*.xml
  configuration:
    log-impl: org.apache.ibatis.logging.stdout.StdOutImpl
```

---

## 🐍 Flask实现方案

### 1. Flask三层架构设计

```
┌─────────────────────────────────────────┐
│      Blueprint/Route 层（REST API）      │
│  article_routes.py                      │
│  - 路由定义                             │
│  - 请求参数解析                         │
│  - 返回JSON响应                         │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│          Service 层（业务逻辑）          │
│  article_service.py                     │
│  - 业务逻辑处理                         │
│  - 数据转换（Dict → DTO）               │
│  - 调用DAO层                            │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│          DAO 层（数据访问）              │
│  article_dao.py                         │
│  - 数据库查询                           │
│  - SQL执行（SQLAlchemy ORM）            │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│               MySQL 数据库                │
└──────────────────────────────────────────┘
```

### 2. Flask代码实现

#### 2.1 项目结构

```
flask_rag_backend/
├── app.py                 # Flask应用入口
├── config.py             # 配置文件
├── requirements.txt      # 依赖包
├── models/
│   ├── __init__.py
│   ├── article.py       # SQLAlchemy模型
│   └── user.py
├── dao/
│   ├── __init__.py
│   ├── article_dao.py    # 数据访问层
│   └── database.py       # 数据库连接
├── services/
│   ├── __init__.py
│   └── article_service.py  # 业务逻辑层
└── routes/
    ├── __init__.py
    └── article_routes.py   # 路由层
```

#### 2.2 配置文件（config.py）

```python
import os

class Config:
    """应用配置"""
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'your-secret-key'
    
    # 数据库配置
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'mysql+pymysql://root:password@localhost:3306/database_name?charset=utf8mb4'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ECHO = True  # 打印SQL语句
    
    # 分页配置
    ARTICLES_PER_PAGE = 10
```

#### 2.3 数据库模型（models/article.py）

```python
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class ArticleInfo(db.Model):
    """文章信息模型"""
    __tablename__ = 'article_info'
    
    article_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.user_id'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    editor_type = db.Column(db.String(20), nullable=False)
    state = db.Column(db.Integer, default=0)
    view_count = db.Column(db.Integer, default=0)
    create_time = db.Column(db.DateTime, default=datetime.utcnow)
    
    # 关系定义
    author = db.relationship('User', backref='articles')
    content = db.relationship('ArticleContent', backref='article', uselist=False)
    tags = db.relationship('Tag', secondary='article_tag', backref='articles')

class ArticleContent(db.Model):
    """文章内容模型"""
    __tablename__ = 'article_content'
    
    article_id = db.Column(db.Integer, db.ForeignKey('article_info.article_id'), 
                           primary_key=True)
    content = db.Column(db.Text)

class Tag(db.Model):
    """标签模型"""
    __tablename__ = 'tag'
    
    tag_id = db.Column(db.Integer, primary_key=True)
    tag_name = db.Column(db.String(50), unique=True, nullable=False)

# 文章标签关联表（多对多）
article_tag = db.Table('article_tag',
    db.Column('article_id', db.Integer, db.ForeignKey('article_info.article_id')),
    db.Column('tag_id', db.Integer, db.ForeignKey('tag.tag_id'))
)
```

#### 2.4 DAO层（dao/article_dao.py）

```python
from models.article import ArticleInfo, ArticleContent, Tag
from dao.database import db

class ArticleDAO:
    """文章数据访问对象"""
    
    @staticmethod
    def search_by_title(title):
        """根据标题搜索文章"""
        return ArticleInfo.query.filter(
            ArticleInfo.title.like(f'%{title}%'),
            ArticleInfo.state == 0
        ).order_by(ArticleInfo.article_id.desc()).all()
    
    @staticmethod
    def search_by_content(content):
        """根据内容搜索文章"""
        return db.session.query(ArticleInfo).join(ArticleContent).filter(
            ArticleContent.content.like(f'%{content}%'),
            ArticleInfo.state == 0
        ).order_by(ArticleInfo.article_id.desc()).all()
    
    @staticmethod
    def search_by_author(author_name):
        """根据作者搜索文章"""
        from models.user import User
        return db.session.query(ArticleInfo).join(User).filter(
            User.user_name.like(f'%{author_name}%'),
            ArticleInfo.state == 0
        ).order_by(ArticleInfo.article_id.desc()).all()
    
    @staticmethod
    def search_by_tag_id(tag_id):
        """根据标签ID搜索文章"""
        tag = Tag.query.get(tag_id)
        if tag:
            return tag.articles.filter(ArticleInfo.state == 0).order_by(
                ArticleInfo.article_id.desc()
            ).all()
        return []
    
    @staticmethod
    def get_article_detail(article_id):
        """获取文章详情"""
        return ArticleInfo.query.filter_by(
            article_id=article_id,
            state=0
        ).first()
```

#### 2.5 Service层（services/article_service.py）

```python
from dao.article_dao import ArticleDAO
from models.article import ArticleInfo

class ArticleService:
    """文章业务逻辑服务"""
    
    def __init__(self):
        self.dao = ArticleDAO()
    
    def search_articles_by_title(self, title):
        """根据标题搜索文章（带数据转换）"""
        if not title or not title.strip():
            return []
        
        articles = self.dao.search_by_title(title.strip())
        return self._build_article_list_response(articles)
    
    def search_articles_by_content(self, content):
        """根据内容搜索文章"""
        if not content or not content.strip():
            return []
        
        articles = self.dao.search_by_content(content.strip())
        return self._build_article_list_response(articles)
    
    def search_articles_by_tag_id(self, tag_id):
        """根据标签ID搜索文章"""
        if not tag_id:
            return []
        
        articles = self.dao.search_by_tag_id(tag_id)
        return self._build_article_list_response(articles)
    
    def _build_article_list_response(self, articles):
        """构建文章列表响应（Entity → Dict）"""
        result = []
        for article in articles:
            article_dict = {
                'articleInfo': {
                    'articleId': article.article_id,
                    'userId': article.user_id,
                    'title': article.title,
                    'editorType': article.editor_type,
                    'state': article.state,
                    'viewCount': article.view_count,
                    'author': {
                        'userId': article.author.user_id,
                        'userName': article.author.user_name,
                        'userEmail': article.author.user_email,
                        'userPhoto': article.author.user_photo,
                        'isManager': article.author.is_manager
                    } if article.author else None
                },
                'summary': self._extract_summary(article.content.content) if article.content else '',
                'tags': [{'tagId': tag.tag_id, 'tagName': tag.tag_name} 
                        for tag in article.tags],
                'coverImage': '',  # 根据实际需求
                'viewCount': article.view_count
            }
            result.append(article_dict)
        return result
    
    def _extract_summary(self, content, max_length=200):
        """提取文章摘要（前200字）"""
        if not content:
            return ''
        return content[:max_length] + '...' if len(content) > max_length else content
```

#### 2.6 Route层（routes/article_routes.py）

```python
from flask import Blueprint, request, jsonify
from services.article_service import ArticleService

article_bp = Blueprint('article', __name__, url_prefix='/article')
article_service = ArticleService()

def create_response(data=None, message='success', code=200):
    """统一响应格式"""
    return jsonify({
        'code': code,
        'message': message,
        'data': data
    }), code

@article_bp.route('/search/title', methods=['GET'])
def search_by_title():
    """根据标题搜索文章"""
    try:
        title = request.args.get('title')
        if not title:
            return create_response(None, '标题参数不能为空', 400)
        
        articles = article_service.search_articles_by_title(title)
        return create_response(articles, '搜索成功')
    except Exception as e:
        return create_response(None, f'服务器内部错误: {str(e)}', 500)

@article_bp.route('/search/content', methods=['GET'])
def search_by_content():
    """根据内容搜索文章"""
    try:
        content = request.args.get('content')
        if not content:
            return create_response(None, '内容参数不能为空', 400)
        
        articles = article_service.search_articles_by_content(content)
        return create_response(articles, '搜索成功')
    except Exception as e:
        return create_response(None, f'服务器内部错误: {str(e)}', 500)

@article_bp.route('/search/tagId', methods=['GET'])
def search_by_tag_id():
    """根据标签ID搜索文章"""
    try:
        tag_id = request.args.get('tagId', type=int)
        if not tag_id:
            return create_response(None, '标签ID参数不能为空', 400)
        
        articles = article_service.search_articles_by_tag_id(tag_id)
        return create_response(articles, '搜索成功')
    except Exception as e:
        return create_response(None, f'服务器内部错误: {str(e)}', 500)

@article_bp.route('/detail', methods=['GET'])
def get_article_detail():
    """获取文章详情"""
    try:
        article_id = request.args.get('articleId', type=int)
        if not article_id:
            return create_response(None, '文章ID参数不能为空', 400)
        
        article = article_service.get_article_detail(article_id)
        if article:
            return create_response(article, '获取成功')
        else:
            return create_response(None, '文章不存在', 404)
    except Exception as e:
        return create_response(None, f'服务器内部错误: {str(e)}', 500)
```

#### 2.7 应用入口（app.py）

```python
from flask import Flask
from flask_cors import CORS
from config import Config
from models.article import db
from routes.article_routes import article_bp

def create_app(config_class=Config):
    """应用工厂函数"""
    app = Flask(__name__)
    app.config.from_object(config_class)
    
    # 初始化扩展
    db.init_app(app)
    CORS(app)  # 跨域支持
    
    # 注册蓝图
    app.register_blueprint(article_bp)
    
    # 创建数据库表（开发环境）
    with app.app_context():
        db.create_all()
    
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=5000, debug=True)
```

#### 2.8 依赖文件（requirements.txt）

```txt
Flask==3.0.0
Flask-SQLAlchemy==3.1.1
Flask-CORS==4.0.0
PyMySQL==1.1.0
cryptography==41.0.7
```

---

## 🔄 代码对比

### Spring Boot vs Flask

| 特性 | Spring Boot | Flask |
|------|-------------|-------|
| **路由定义** | `@GetMapping("/search/title")` | `@article_bp.route('/search/title', methods=['GET'])` |
| **参数获取** | `@RequestParam String title` | `request.args.get('title')` |
| **返回响应** | `return Result.success(data)` | `return jsonify({'code': 200, 'data': data})` |
| **依赖注入** | `@Autowired` | 手动实例化或使用Flask-Injector |
| **ORM框架** | MyBatis（XML映射） | SQLAlchemy（ORM对象） |
| **数据库查询** | MyBatis SQL映射 | SQLAlchemy Query API |
| **异常处理** | `@ExceptionHandler` | `try-except` + 装饰器 |
| **配置文件** | `application.yml` | `config.py` |
| **启动方式** | `mvn spring-boot:run` | `python app.py` |

### 查询方式对比

**Spring Boot (MyBatis)**：
```xml
<select id="searchByTitle" resultMap="ArticleInfoResultMap">
    SELECT ai.*, u.*
    FROM article_info ai
    LEFT JOIN user u ON ai.user_id = u.user_id
    WHERE ai.state = 0 AND ai.title LIKE CONCAT('%', #{title}, '%')
</select>
```

**Flask (SQLAlchemy)**：
```python
ArticleInfo.query.filter(
    ArticleInfo.title.like(f'%{title}%'),
    ArticleInfo.state == 0
).join(User).all()
```

---

## 🚀 部署Flask应用

### 1. 安装依赖
```bash
pip install -r requirements.txt
```

### 2. 配置环境变量
```bash
export DATABASE_URL="mysql+pymysql://root:password@localhost:3306/db_name"
export SECRET_KEY="your-secret-key"
```

### 3. 运行应用
```bash
python app.py
```

### 4. 使用Gunicorn（生产环境）
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

---

## 📝 总结

### Spring Boot封装特点
- ✅ **自动化程度高**：依赖注入、自动配置
- ✅ **企业级特性**：事务管理、AOP、安全框架
- ✅ **类型安全**：强类型Java，编译期检查
- ✅ **生态丰富**：Spring生态成熟

### Flask封装特点
- ✅ **轻量级**：核心简洁，按需扩展
- ✅ **灵活性高**：可以选择合适的库
- ✅ **Python生态**：易于集成AI/ML库
- ✅ **快速开发**：适合原型和小型项目

### 选择建议
- **使用Spring Boot**：大型企业项目、Java技术栈、需要企业级特性
- **使用Flask**：快速原型、Python技术栈、需要AI集成、小型到中型项目

---

## 🔗 相关资源

- [Flask官方文档](https://flask.palletsprojects.com/)
- [SQLAlchemy文档](https://docs.sqlalchemy.org/)
- [Flask-SQLAlchemy文档](https://flask-sqlalchemy.palletsprojects.com/)


