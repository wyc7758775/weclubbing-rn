
import http from '../../../core/http'
import constant from '../../../core/constant'
import Toast from "react-native-root-toast"


/**
 * 1、根据角色获取一级类型嵌套二级类型嵌套三级数据
 * */
export const getDataByRole = function({index, limit, filter, role, classify, dataType, pCode}, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/service/help/center/page/filter',
        {
          index: index,
          limit: limit,
          filter: filter,
          role: role,
          classify: classify, // firstType - secondType - data
          dataType: dataType, // graphic:图文 video:视频
          pcode: pCode, // 父级code，用来根据code获取下一级数据的字段
        },
        success,
        error || ((status, resultCode, message, data) => {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    )
}

export const getDataByRoleNoLimit = function({role, userId}, success, error) {
  http.get(
      constant.REMOTE_URL + '/biz/service/help/center/getDataByRole',
      {
        userId: userId,
        role: role,
      },
      success,
      error || ((status, resultCode, message, data) => {
          Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
      })
  )
}
// operation question status
export const operationHandle = function({operation, questionId}, success, error) {
  http.get(
      constant.REMOTE_URL + '/biz/service/help/center/save/operation',
      {
        questionId: questionId,
        operation: operation,
      },
      success,
      error || ((status, resultCode, message, data) => {
          Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
      })
  )
}

// get question detail biz/service/help/center/info
export const getQuestionDetail = ({id, userId}, success, error) => {
  http.get(
    constant.REMOTE_URL + '/biz/service/help/center/info',
    {
      id: id,
      userId: userId,
    },
    success,
    error || ((status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
    })
)
}