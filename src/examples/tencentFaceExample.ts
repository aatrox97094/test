// 腾讯云人脸识别使用示例

import { detectFace, searchFaces, createGroup, createPerson } from '@/api/tencentFace'

// 示例1: 检测人脸
export async function detectFaceExample() {
  try {
    // 假设你有一个base64格式的图片
    const imageBase64 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...' // 实际使用时替换为真实的base64数据
    
    const result = await detectFace(imageBase64)
    console.log('人脸检测结果:', result)
    
    if (result.Response.FaceInfos && result.Response.FaceInfos.length > 0) {
      console.log('检测到人脸数量:', result.Response.FaceInfos.length)
      console.log('人脸质量评分:', result.Response.FaceInfos[0].FaceAttributesInfo?.FaceQuality?.Score)
    }
  } catch (error) {
    console.error('人脸检测失败:', error)
  }
}

// 示例2: 创建人员库
export async function createGroupExample() {
  try {
    const result = await createGroup('user_group_001', '用户人员库')
    console.log('创建人员库结果:', result)
  } catch (error) {
    console.error('创建人员库失败:', error)
  }
}

// 示例3: 注册用户人脸
export async function registerUserExample() {
  try {
    const imageBase64 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...' // 实际使用时替换为真实的base64数据
    
    const result = await createPerson(
      'user_001', // 用户ID
      '张三', // 用户姓名
      'user_group_001', // 人员库ID
      imageBase64 // 人脸图片base64数据
    )
    console.log('注册用户结果:', result)
  } catch (error) {
    console.error('注册用户失败:', error)
  }
}

// 示例4: 搜索人脸
export async function searchFaceExample() {
  try {
    const imageBase64 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...' // 实际使用时替换为真实的base64数据
    const groupIds = ['user_group_001'] // 要搜索的人员库ID列表
    
    const result = await searchFaces(imageBase64, groupIds)
    console.log('人脸搜索结果:', result)
    
    if (result.Response.Candidates && result.Response.Candidates.length > 0) {
      const bestMatch = result.Response.Candidates[0]
      console.log('最佳匹配:', bestMatch.PersonName, '匹配度:', bestMatch.Score)
    } else {
      console.log('未找到匹配的人脸')
    }
  } catch (error) {
    console.error('人脸搜索失败:', error)
  }
}

// 示例5: 完整的人脸识别流程
export async function completeFaceRecognitionFlow() {
  try {
    console.log('开始人脸识别流程...')
    
    // 1. 检测人脸
    console.log('1. 检测人脸...')
    const imageBase64 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...' // 实际使用时替换为真实的base64数据
    
    const detectResult = await detectFace(imageBase64)
    if (detectResult.Response.Error) {
      throw new Error(detectResult.Response.Error.Message)
    }
    
    if (!detectResult.Response.FaceInfos || detectResult.Response.FaceInfos.length === 0) {
      throw new Error('未检测到人脸')
    }
    
    console.log('✅ 人脸检测成功')
    
    // 2. 搜索人脸
    console.log('2. 搜索人脸...')
    const groupIds = ['user_group_001']
    const searchResult = await searchFaces(imageBase64, groupIds)
    
    if (searchResult.Response.Error) {
      throw new Error(searchResult.Response.Error.Message)
    }
    
    if (searchResult.Response.Candidates && searchResult.Response.Candidates.length > 0) {
      const bestMatch = searchResult.Response.Candidates[0]
      console.log('✅ 人脸识别成功')
      console.log('匹配用户:', bestMatch.PersonName)
      console.log('匹配度:', bestMatch.Score + '%')
      
      return {
        success: true,
        personName: bestMatch.PersonName,
        confidence: bestMatch.Score
      }
    } else {
      console.log('❌ 未找到匹配的人脸')
      return {
        success: false,
        message: '未找到匹配的人脸信息'
      }
    }
    
  } catch (error: any) {
    console.error('❌ 人脸识别失败:', error.message)
    return {
      success: false,
      message: error.message
    }
  }
}

// 使用示例
// 在Vue组件中使用：
/*
import { completeFaceRecognitionFlow } from '@/examples/tencentFaceExample'

// 在组件方法中调用
const handleFaceRecognition = async () => {
  const result = await completeFaceRecognitionFlow()
  if (result.success) {
    console.log('识别成功:', result.personName, '置信度:', result.confidence)
  } else {
    console.log('识别失败:', result.message)
  }
}
*/

