
 /* create by WuYuCun on 2020/08/18
 * reducer
 */

import { combineReducers } from 'redux'
import TestlistReducer from './item/TestListReducer'
import GoodManageListReducer from './item/GoodManage'
import ProductReducer from "../../../product/redux/reducer/index"
import UserReducer from "../../../login/redux/reducer/index"
import MessageReducer from "../../../message/redux/reducer/index"
import CheckinReducer from "../../../merchantCheckin/redux/reducer/index"

// 这里面必须要有初始数据 - 否则报错,所有模块的reducer都添加进来
const rootReducer = combineReducers(Object.assign({
        listReducer: TestlistReducer,
        GoodManageListReducer: GoodManageListReducer,
    },
    ProductReducer,
    UserReducer,
    MessageReducer,
    CheckinReducer
))

export default rootReducer
