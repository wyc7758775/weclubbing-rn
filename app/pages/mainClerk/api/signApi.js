import http from '../../../core/http'
import constant from '../../../core/constant'
import api from "../../../core/api";

class SignContextApi {
  // 获取该名片的所有id列表
  pageClerkListByClerkId() {
    return new Promise((resolve, reject) => {
      http.get(
        constant.CLOUD_URL + '/biz/allClerkId',
        {
          userId: api.d.user.id
        },
        (status, resultCode, message, data) => {
          resolve(data)
        },
        (status, resultCode, message, data) => {
          reject(message)
        }
      )
    })
  }
  // 更新名片模版
  updateModifiedTimeSignContextSort({ id, clerkId }) {
    // console.warn('更新名片模版的接口：', id, '和', clerkId)
    return new Promise((resolve, reject) => {
      http.post(
        constant.CLOUD_URL + '/message/template/edit/status',
        {
          id, clerkId 
        },
        (status, resultCode, message, data) => {
          console.warn(message)
          resolve(data)
        },
        (status, resultCode, message, data) => {
          console.warn(message)
          reject(message)
        }
      )
    })
  }

  // 获取最新的模版数据
  getLastSignContext(clerkId) {
    return new Promise((resolve, reject) => {
      http.get(
        constant.CLOUD_URL + '/message/template/getNew',
        {
          clerkId 
        },
        (status, resultCode, message, data) => {
          resolve(data)
        },
        (status, resultCode, message, data) => {
          reject(message)
        }
      )
    })
  }
}

export default new SignContextApi()
