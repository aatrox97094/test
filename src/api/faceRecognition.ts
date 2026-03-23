import request from '../utils/request'

// 人脸相似度检测API（保留用于其他场景）
export function compareFaces(imageA: string, imageB: string) {
  return request({
    url: '/user/face-compare',
    method: 'post',
    data: {
      imageA,
      imageB
    },
    headers: {
      'Content-Type': 'application/json'
    }
  })
}

// 人脸识别登录API（搜索人员库）
export function faceRecognitionLogin(image: string, userName: string) {
  return request({
    url: '/user/face-login',
    method: 'post',
    data: {
      image,
      userName
    },
    headers: {
      'Content-Type': 'application/json'
    }
  })
}

// 用户注册人脸API
export function faceRegister(image: string, userName: string) {
  return request({
    url: '/user/face-register',
    method: 'post',
    data: {
      image,
      userName
    },
    headers: {
      'Content-Type': 'application/json'
    }
  })
}

// 创建人员API
export function createPerson(personId: string, personName: string) {
  return request({
    url: '/user/person/create',
    method: 'post',
    data: {
      personId,
      personName
    },
    headers: {
      'Content-Type': 'application/json'
    }
  })
}

// 添加人脸到人员API
export function addFaceToPerson(personId: string, image: string) {
  return request({
    url: '/user/person/add-face',
    method: 'post',
    data: {
      personId,
      image
    },
    headers: {
      'Content-Type': 'application/json'
    }
  })
}

// 搜索人脸API
export function searchFaces(image: string) {
  return request({
    url: '/user/person/search-faces',
    method: 'post',
    data: {
      image
    },
    headers: {
      'Content-Type': 'application/json'
    }
  })
}

// 删除人员API
export function deletePerson(personId: string) {
  return request({
    url: `/user/person/${personId}`,
    method: 'delete'
  })
}

// 获取用户头像作为参考图片
export function getUserPhoto(userName: string) {
  return `/api/user/photo?userName=${userName}`
}
