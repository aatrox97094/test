import axios from 'axios'
import CryptoJS from 'crypto-js'

// 腾讯云人脸识别配置
interface TencentFaceConfig {
  secretId: string
  secretKey: string
  region: string
  endpoint: string
}

// 默认配置 - 请替换为您的实际配置
const config: TencentFaceConfig = {
  secretId: 'your_secret_id', // 请替换为您的SecretId
  secretKey: 'your_secret_key', // 请替换为您的SecretKey
  region: 'ap-beijing', // 地域，如：ap-beijing, ap-shanghai等
  endpoint: 'iai.tencentcloudapi.com'
}

// 生成签名
function generateSignature(params: any, secretKey: string): string {
  const sortedParams = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&')
  
  const stringToSign = `GET${config.endpoint}/?${sortedParams}`
  return CryptoJS.HmacSHA1(stringToSign, secretKey).toString(CryptoJS.enc.Base64)
}

// 人脸检测API
export async function detectFace(imageBase64: string): Promise<any> {
  const timestamp = Math.floor(Date.now() / 1000)
  const nonce = Math.floor(Math.random() * 1000000)
  
  const params: any = {
    Action: 'DetectFace',
    Version: '2020-03-03',
    Region: config.region,
    Image: imageBase64,
    FaceModelVersion: '3.0',
    MaxFaceNum: 1,
    MinFaceSize: 20,
    NeedFaceAttributes: 1,
    NeedQualityAssessment: 1,
    Timestamp: timestamp,
    Nonce: nonce,
    SecretId: config.secretId
  }

  // 生成签名
  const signature = generateSignature(params, config.secretKey)
  params['Signature'] = signature

  try {
    const response = await axios.get(`https://${config.endpoint}`, {
      params,
      timeout: 10000
    })
    
    return response.data
  } catch (error) {
    console.error('腾讯云人脸检测API调用失败:', error)
    throw error
  }
}

// 人脸比对API
export async function compareFace(imageABase64: string, imageBBase64: string): Promise<any> {
  const timestamp = Math.floor(Date.now() / 1000)
  const nonce = Math.floor(Math.random() * 1000000)
  
  const params: any = {
    Action: 'CompareFace',
    Version: '2020-03-03',
    Region: config.region,
    ImageA: imageABase64,
    ImageB: imageBBase64,
    QualityControl: 1,
    FaceModelVersion: '3.0',
    Timestamp: timestamp,
    Nonce: nonce,
    SecretId: config.secretId
  }

  // 生成签名
  const signature = generateSignature(params, config.secretKey)
  params['Signature'] = signature

  try {
    const response = await axios.get(`https://${config.endpoint}`, {
      params,
      timeout: 10000
    })
    
    return response.data
  } catch (error) {
    console.error('腾讯云人脸比对API调用失败:', error)
    throw error
  }
}

// 人脸搜索API（需要先创建人员库）
export async function searchFaces(imageBase64: string, groupIds: string[]): Promise<any> {
  const timestamp = Math.floor(Date.now() / 1000)
  const nonce = Math.floor(Math.random() * 1000000)
  
  const params: any = {
    Action: 'SearchFaces',
    Version: '2020-03-03',
    Region: config.region,
    Image: imageBase64,
    GroupIds: groupIds,
    MaxFaceNum: 1,
    MinFaceSize: 20,
    MaxPersonNum: 1,
    QualityControl: 1,
    FaceMatchThreshold: 60,
    Timestamp: timestamp,
    Nonce: nonce,
    SecretId: config.secretId
  }

  // 生成签名
  const signature = generateSignature(params, config.secretKey)
  params['Signature'] = signature

  try {
    const response = await axios.get(`https://${config.endpoint}`, {
      params,
      timeout: 10000
    })
    
    return response.data
  } catch (error) {
    console.error('腾讯云人脸搜索API调用失败:', error)
    throw error
  }
}

// 创建人员库
export async function createGroup(groupId: string, groupName: string): Promise<any> {
  const timestamp = Math.floor(Date.now() / 1000)
  const nonce = Math.floor(Math.random() * 1000000)
  
  const params: any = {
    Action: 'CreateGroup',
    Version: '2020-03-03',
    Region: config.region,
    GroupId: groupId,
    GroupName: groupName,
    Timestamp: timestamp,
    Nonce: nonce,
    SecretId: config.secretId
  }

  // 生成签名
  const signature = generateSignature(params, config.secretKey)
  params['Signature'] = signature

  try {
    const response = await axios.get(`https://${config.endpoint}`, {
      params,
      timeout: 10000
    })
    
    return response.data
  } catch (error) {
    console.error('腾讯云创建人员库API调用失败:', error)
    throw error
  }
}

// 添加人员到人员库
export async function createPerson(personId: string, personName: string, groupId: string, imageBase64: string): Promise<any> {
  const timestamp = Math.floor(Date.now() / 1000)
  const nonce = Math.floor(Math.random() * 1000000)
  
  const params: any = {
    Action: 'CreatePerson',
    Version: '2020-03-03',
    Region: config.region,
    PersonId: personId,
    PersonName: personName,
    GroupIds: [groupId],
    Image: imageBase64,
    QualityControl: 1,
    UniquePersonControl: 1,
    Timestamp: timestamp,
    Nonce: nonce,
    SecretId: config.secretId
  }

  // 生成签名
  const signature = generateSignature(params, config.secretKey)
  params['Signature'] = signature

  try {
    const response = await axios.get(`https://${config.endpoint}`, {
      params,
      timeout: 10000
    })
    
    return response.data
  } catch (error) {
    console.error('腾讯云添加人员API调用失败:', error)
    throw error
  }
}

export default {
  detectFace,
  compareFace,
  searchFaces,
  createGroup,
  createPerson
}
