//api/user.ts
import request from "@/utils/request";

/**
 * 根据邮箱发送验证码
 * @param email 
 * @returns null
 */
export function sendVerificationCode(email:string){
    return request.post(`/user/verificationCode?email=${email}`)
}


/** 
 * 用户注册
 *  @param {string} userName 
  * @param {string} userPassword 
  * @param {string} userEmail 
  * @param {string} code 
  * @returns
 */
export function register(userName: string, userPassword: string, userEmail: string, code: string){
  return request.post(`/user/register?userName=${userName}&userPassword=${userPassword}&userEmail=${userEmail}&code=${code}`);
}


/** 
 * 用户登录
 * @param {string} userName 
  * @param {string} userPassword 
  * @returns
 */
export function login(userName: string, userPassword: string) {
  return request.post(`/user/login?userName=${userName}&userPassword=${userPassword}`);
}

/** 
 * 根据用户名获取头像文件流
 * @param {string} userName 
  * @returns
 */
export function getUserPhoto(userName: string) {
  return request.get(`/user/photo?userName=${userName}`, {
    responseType: 'blob'
  })
}

/** 
 * 设置用户头像
 * @param {string} userId 
  * @param {string} file 
  * @returns
 */
export function setUserPhoto(userId: number, formData: FormData) {
  return request.post(`/user/photo?userId=${userId}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

