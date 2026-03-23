# 人脸验证功能详细说明

## 🎯 人脸验证工作原理

### 验证流程
```
用户登录 → 输入用户名密码 → 登录成功 → 弹出人脸识别界面 → 拍摄照片 → 获取用户头像 → 相似度比较 → 验证结果
```

### 具体步骤

1. **用户输入登录信息**
   - 用户名：`form.userName`
   - 密码：`form.userPassword`

2. **登录成功后触发人脸识别**
   - 系统自动弹出人脸识别界面
   - 传递用户名给 `FaceRecognition` 组件

3. **人脸识别过程**
   - 用户拍摄照片（摄像头实时拍摄）
   - 系统获取用户头像作为参考图片
   - 调用腾讯云API进行相似度比较

4. **验证结果判断**
   - 相似度 ≥ 70%：验证成功，跳转到用户主页
   - 相似度 < 70%：验证失败，显示错误信息

## 🔍 参考图片来源

### 用户头像获取
```typescript
// 获取用户头像URL
const photoUrl = getUserPhoto(userName) // 返回: /api/user/photo?userName=${userName}

// 后端接口
@GetMapping("/photo")
public ResponseEntity<Resource> getUserPhoto(@RequestParam String userName) {
    User user = userService.findByUserName(userName).getData();
    if (user == null || user.getUserPhoto() == null) {
        return ResponseEntity.notFound().build();
    }
    File file = new File(user.getUserPhoto());
    FileSystemResource resource = new FileSystemResource(file);
    return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_TYPE, "image/jpeg")
            .body(resource);
}
```

### 头像存储位置
- **数据库字段**：`user.user_photo` 存储头像文件路径
- **文件系统**：头像文件存储在服务器文件系统中
- **访问方式**：通过 `/api/user/photo?userName=用户名` 接口访问

## 🛠️ 代码实现

### 1. 组件参数传递
```vue
<!-- Login.vue -->
<FaceRecognition 
  :visible="showFaceRecognition"
  :userName="form.userName"  <!-- 传递用户名 -->
  @success="handleFaceRecognitionSuccess"
  @error="handleFaceRecognitionError"
  @close="handleCloseFaceRecognition"
/>
```

### 2. 获取参考图片
```typescript
// FaceRecognition.vue
const getReferenceImage = async (): Promise<string | null> => {
  try {
    // 从props获取当前用户名
    const userName = props.userName || 'Admin'
    const photoUrl = getUserPhoto(userName)
    
    // 将图片转换为base64
    const response = await fetch(photoUrl)
    if (!response.ok) {
      return null
    }
    
    const blob = await response.blob()
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => {
        const base64 = reader.result as string
        resolve(base64.split(',')[1]) // 移除data:image/jpeg;base64,前缀
      }
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(blob)
    })
  } catch (error) {
    console.error('获取参考图片失败:', error)
    return null
  }
}
```

### 3. 相似度比较
```typescript
// 调用后端API进行人脸相似度检测
const response = await compareFaces(base64Data, referenceImage)

if (response.data.success) {
  const similarity = response.data.data
  const confidence = Math.round(similarity)
  
  if (similarity >= 70) { // 根据腾讯云文档，推荐相似度大于等于70时可判断为同一人
    // 识别成功
    recognitionResult.value = {
      success: true,
      message: `人脸识别成功，相似度: ${confidence}%`,
      confidence: confidence
    }
    emit('success', recognitionResult.value)
  } else {
    // 识别失败
    recognitionResult.value = {
      success: false,
      message: `人脸相似度不足，当前相似度: ${confidence}%`
    }
  }
}
```

## 📋 使用要求

### 1. 用户必须设置头像
- 用户需要先上传头像图片
- 头像应该是清晰的正面照片
- 建议使用高质量的照片

### 2. 头像设置方法
```typescript
// 后端接口
@PostMapping(value = "/photo")
public HttpResult<String> setUserPhoto(@RequestParam Integer userId, @RequestParam MultipartFile file) {
    return userService.setUserPhoto(userId, file);
}
```

### 3. 头像质量要求
- 图片格式：PNG、JPG、JPEG、BMP
- 图片大小：不超过5MB
- 图片尺寸：长边不超过4000像素，短边不小于64像素
- 人脸要求：清晰可见，无遮挡，光线充足

## 🔧 故障排除

### 1. "未找到参考图片" 错误
**原因**：
- 用户没有设置头像
- 头像文件不存在
- 头像文件路径错误

**解决方案**：
1. 确保用户已设置头像
2. 检查头像文件是否存在
3. 验证头像文件路径是否正确

### 2. 头像获取失败
**检查步骤**：
1. 访问头像URL：`http://localhost:8080/api/user/photo?userName=用户名`
2. 检查用户表中是否有 `user_photo` 字段
3. 验证头像文件是否存在于服务器上

### 3. 相似度检测失败
**可能原因**：
- 头像质量不佳
- 拍摄照片质量不佳
- 光线不足
- 面部有遮挡

**解决方案**：
1. 重新设置高质量头像
2. 确保拍摄环境光线充足
3. 保持面部清晰可见

## 📊 相似度阈值说明

### 腾讯云推荐阈值
- **70%**：推荐阈值，误通过率千分之一
- **80%**：高安全阈值，误通过率万分之一
- **60%**：宽松阈值，可能误通过率较高

### 当前设置
```typescript
if (similarity >= 70) { // 使用70%作为阈值
  // 验证成功
} else {
  // 验证失败
}
```

## 🎯 总结

人脸验证功能通过比较用户拍摄的照片与用户账号头像的相似度来验证身份。用户需要：

1. **设置头像**：上传清晰的正面照片作为参考
2. **登录时验证**：系统自动进行人脸识别验证
3. **相似度判断**：相似度≥70%时验证成功

这种方式的优点是简单易用，不需要复杂的人员库管理，只需要用户有头像即可使用人脸识别功能。



