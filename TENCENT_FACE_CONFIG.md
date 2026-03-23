# 腾讯云人脸识别配置说明

## 1. 获取腾讯云API密钥

1. 登录腾讯云控制台：https://console.cloud.tencent.com/
2. 进入"访问管理" -> "API密钥管理"
3. 创建或查看您的SecretId和SecretKey

## 2. 开通人脸识别服务

1. 在腾讯云控制台搜索"人脸识别"
2. 开通人脸识别服务
3. 选择合适的地域（如：北京、上海等）

## 3. 配置API密钥

修改 `src/api/tencentFace.ts` 文件中的配置：

```typescript
const config: TencentFaceConfig = {
  secretId: 'your_secret_id', // 替换为您的SecretId
  secretKey: 'your_secret_key', // 替换为您的SecretKey
  region: 'ap-beijing', // 替换为您选择的地域
  endpoint: 'iai.tencentcloudapi.com'
}
```

## 4. 创建人员库

在首次使用前，需要创建人员库：

```typescript
import { createGroup } from '@/api/tencentFace'

// 创建人员库
const result = await createGroup('user_group', '用户人员库')
console.log(result)
```

## 5. 注册用户人脸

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

## 6. 地域代码对照表

| 地域 | 代码 |
|------|------|
| 北京 | ap-beijing |
| 上海 | ap-shanghai |
| 广州 | ap-guangzhou |
| 成都 | ap-chengdu |
| 重庆 | ap-chongqing |
| 深圳 | ap-shenzhen-fsi |
| 香港 | ap-hongkong |
| 新加坡 | ap-singapore |
| 硅谷 | na-siliconvalley |
| 弗吉尼亚 | na-ashburn |

## 7. API调用流程

1. **人脸检测**：检测图片中是否有人脸
2. **人脸搜索**：在人员库中搜索匹配的人脸
3. **返回结果**：返回匹配度和用户信息

## 8. 注意事项

1. 确保图片质量良好，光线充足
2. 人脸应清晰可见，无遮挡
3. 建议图片尺寸不小于200x200像素
4. API调用有频率限制，请合理使用

## 9. 错误处理

常见错误及解决方案：

- **签名错误**：检查SecretId和SecretKey是否正确
- **地域错误**：确认region设置正确
- **权限错误**：确认已开通人脸识别服务
- **人员库不存在**：需要先创建人员库
- **图片格式错误**：确保图片为base64格式

## 10. 费用说明

腾讯云人脸识别按调用次数计费，具体费用请查看腾讯云官方定价页面。

