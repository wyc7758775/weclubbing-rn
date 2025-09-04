/**
 * create by WuYuCun on 2020/08/16
 * store 的配置文件
 */
 
import { createStore, applyMiddleware } from 'redux'
import thunkMiddleware from 'redux-thunk'
import rootReducer from '../reducer/IndexReducers'
 
 
const createStoreWithMiddleware = applyMiddleware(thunkMiddleware)(createStore)

const store = createStoreWithMiddleware(rootReducer);

export default function configureStore(initialState) {
  return store
}
