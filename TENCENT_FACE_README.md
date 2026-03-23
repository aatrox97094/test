# 腾讯云人脸识别集成说明

## 概述

本项目已集成腾讯云人脸识别API，支持人脸检测、人脸搜索、人员库管理等功能。用户登录时会自动触发人脸识别验证。

## 功能特性

- ✅ 人脸检测：检测图片中是否有人脸
- ✅ 人脸搜索：在人员库中搜索匹配的人脸
- ✅ 人员库管理：创建和管理人员库
- ✅ 用户注册：添加用户人脸到人员库
- ✅ 质量检测：检测人脸图片质量
- ✅ 自动识别：登录时自动触发人脸识别

## 文件结构

```
src/
├── api/
│   └── tencentFace.ts          # 腾讯云人脸识别API封装
├── components/
│   └── FaceRecognition.vue     # 人脸识别组件
├── examples/
│   └── tencentFaceExample.ts   # 使用示例
└── views/
    └── Login.vue               # 登录页面（已集成人脸识别）
```

## 快速开始

### 1. 配置腾讯云API密钥

编辑 `src/api/tencentFace.ts` 文件：

```typescript
const config: TencentFaceConfig = {
  secretId: 'your_secret_id', // 替换为您的SecretId
  secretKey: 'your_secret_key', // 替换为您的SecretKey
  region: 'ap-beijing', // 替换为您选择的地域
  endpoint: 'iai.tencentcloudapi.com'
}
```

### 2. 创建人员库

```typescript
import { createGroup } from '@/api/tencentFace'

// 创建人员库
const result = await createGroup('user_group', '用户人员库')
```

### 3. 注册用户人脸

```typescript
import { createPerson } from '@/api/tencentFace'

// 注册用户人脸
const result = await createPerson(
  'user_001', // 用户ID
  '张三', // 用户姓名
  'user_group', // 人员库ID
  base64ImageData // 人脸图片base64数据
)
```

### 4. 在登录时使用

人脸识别组件已集成到登录页面，用户登录成功后会自动弹出人脸识别界面。

## API接口说明

### 人脸检测
```typescript
const result = await detectFace(imageBase64)
```

### 人脸搜索
```typescript
const result = await searchFaces(imageBase64, groupIds)
```

### 创建人员库
```typescript
const result = await createGroup(groupId, groupName)
```

### 添加人员
```typescript
const result = await createPerson(personId, personName, groupId, imageBase64)
```

## 使用流程

1. **用户登录** → 输入用户名密码
2. **登录成功** → 自动弹出人脸识别界面
3. **人脸识别** → 用户点击"开始识别"
4. **API调用** → 调用腾讯云人脸识别API
5. **结果处理** → 根据识别结果跳转或提示

## 配置说明

### 环境变量（推荐）

创建 `.env.local` 文件：

```env
VUE_APP_TENCENT_SECRET_ID=your_secret_id
VUE_APP_TENCENT_SECRET_KEY=your_secret_key
VUE_APP_TENCENT_REGION=ap-beijing
VUE_APP_TENCENT_GROUP_ID=user_group
```

然后在 `tencentFace.ts` 中使用：

```typescript
const config: TencentFaceConfig = {
  secretId: import.meta.env.VUE_APP_TENCENT_SECRET_ID,
  secretKey: import.meta.env.VUE_APP_TENCENT_SECRET_KEY,
  region: import.meta.env.VUE_APP_TENCENT_REGION,
  endpoint: 'iai.tencentcloudapi.com'
}
```

## 错误处理

组件已包含完整的错误处理：

- 摄像头权限错误
- 网络请求失败
- API调用错误
- 人脸检测失败
- 人脸匹配失败

## 注意事项

1. **安全性**：请妥善保管API密钥，不要提交到代码仓库
2. **费用**：腾讯云人脸识别按调用次数计费
3. **质量**：确保人脸图片质量良好，光线充足
4. **权限**：需要用户授权摄像头权限
5. **网络**：需要稳定的网络连接

## 故障排除

### 常见问题

1. **签名错误**
   - 检查SecretId和SecretKey是否正确
   - 确认时间同步正确

2. **权限错误**
   - 确认已开通腾讯云人脸识别服务
   - 检查API密钥权限

3. **人员库不存在**
   - 需要先创建人员库
   - 确认GroupId正确

4. **图片格式错误**
   - 确保图片为base64格式
   - 检查图片大小和格式

### 调试方法

1. 打开浏览器开发者工具
2. 查看Console中的错误信息
3. 检查Network请求是否成功
4. 验证API密钥配置

## 扩展功能

### 自定义识别逻辑

可以修改 `FaceRecognition.vue` 中的 `recognizeFace` 函数来实现自定义识别逻辑。

### 添加更多API

可以在 `tencentFace.ts` 中添加更多腾讯云人脸识别API，如：
- 人脸比对
- 人脸验证
- 人脸库管理

## 技术支持

如有问题，请参考：
- [腾讯云人脸识别文档](https://cloud.tencent.com/document/product/867)
- [项目配置说明](TENCENT_FACE_CONFIG.md)
- [使用示例](src/examples/tencentFaceExample.ts)

