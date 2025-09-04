/**
 * create by WuYuCun on 2020/08/18
 */
import * as TYPES from '../ActionType'
import api from '../../api' // 更推荐在组件中调取接口再传进来

export function actionList(list) {
    return (dispatch) => {
        dispatch(success(list))
    }
}

function init(list) {
    return {
        type: TYPES.ACTION_INIT,
        message: '初始化',
        data: list
    }
}

function success(list) {
    return {
        type: TYPES.ACTION_SUCCESS,
        message: '获取成功',
        data: list
    }
}

