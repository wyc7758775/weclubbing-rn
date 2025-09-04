import storage from "../../core/storage";
import constant from "../../core/constant";
import api from "../../core/api"
import configureStore from "../../core/redux/store/Store";

const SESSION = 'sessionDataList';
const MEMBER = 'groupMembersDataList';

const store = configureStore();


/**
 *  会话列表附带
 *  以消息推动红点未读数量（红点以本地为基准）、第一条消息、会话排序
 *  刷新会话列表，匹配本地会话，如果本地不存在会话列表，则去请求该会话聊天记录，然后统一给本地处理
 *  （对比本地列表，不存在id的就添加并请求聊天记录，存在id的匹配最新聊天记录是否对）
 */


/**
 * 聊天记录，倒序处理，做一个获取分页的函数
 */

/**
 * 个人信息作为一个key  和 群成员信息作为一个key
 */

/**
 * 图片保存本地，图片做一个队列，定时去处理下载到本地，下载完后以链接为key保存到一个本地存储中
 * 动态校验，加入获取失败则，去掉key值
 */


/**
 * 收到聊天推送,一切的开端
 * @returns {{}}
 * 如果是群聊 groupId ,如果是单聊 from
 */
export function messageAccept(data) {
    console.log('message:'+JSON.stringify(data));

    if (data && data != null && data != undefined){
        let obj = {};
        let conversationIds = [];
        if(data.type){
            obj = data;
        }else{
            try{
                obj = JSON.parse(data);
            }catch(e){

            }
        }

        if(obj.from && !obj.groupId){//单聊
            conversationIds.push({id:data.from,type:0})
        }else if(obj.groupId){//群聊
            conversationIds.push({id:data.groupId,type:1})
        }else if(obj.groupIds && obj.groupIds.length > 0){ //同一条消息多个群聊都用
            for(let i = 0; i < obj.groupIds.length; i++){
                let index = i;
                conversationIds.push({id:obj.groupIds[index],type:1})
            }

        }
        //把当条消息和组好的ids数组传递过去，因为可能是一对多
        if(conversationIds.length > 0){
            getSession(obj,conversationIds);
        }
    }
}

/**
 * 根据消息获取会话列表，
 * 会话列表和聊天信息列表同步进行保存刷新保证一致性，
 * 已读和未读在详情的情况、点击的情况（统一标注一个正在详情的会话数组）
 */
var getSession =  function(msg,ids) {
    //根据会话id获取会话列表
    let jsonStr = JSON.stringify(ids);
    let state = store.getState();
    let session = state.ImSessionReducer;
    api.HuanXinImMsgChatlist(jsonStr, (status, resultCode, message, data)=>{
        let obj = data;
        if(data && data.length > 0){
            for(let i = 0; i < data.length;i++){
                let index = i;
                let item = data[index];
                //如果是群，要转换统一字段给会话列表
                if (item.groupId) {
                    obj['userId'] = obj.groupId;
                    obj['nickname'] = obj.name;
                }
                let dataSource = Object.assign(msg,obj);
            }
            //合并消息和会话数据
        }
    }, (status, resultCode, message, data)=>{
        console.log(message)
    });


}

/**
 * 保存聊天记录
 */
export function saveImSession(obj) {

}

/**
 * 保存用户数据
 */
export function saveImUser(obj) {

}



/**
 * 标准化保存对象
 * @param data
 * @returns {*}
 */
var storeKey = function (key) {
    let str = constant.DOMAIN;
    if(api.d.user && api.d.user.id){
        str = str + api.d.user.id
    }
    let keyName = '';
    if(key){
        keyName = key + str;
    }
    return keyName;
}


/**
 * 标准化保存对象
 * @param data
 * @returns {*}
 */
var standardInputCon = function (data) {
    let obj = {};
    //判断是群聊还是单聊
    if(data.type && data.type == 1){

    }else{

    }
    return obj;
}

/**
 * 标准化输出，让使用场景不用处理
 * @param data
 * @returns {*}
 */
var standardOutputCon = function (data) {
    let obj = data;
    return obj;
}

/**
 * 获取会话列表
 * @returns {{}}
 */
export function getConversations(userId,func) {

    storage.getItem(
        key,
        (error, str) => {
            let data = null;
            try{
                data = JSON.parse(str);
            }catch(e){
            }
            if(func){
                func(error, data);
            }
        }
    );

    return {}
}

/**
 * 保存单个会话
 * @returns {{}}
 */
export function saveConversation(conversation,func) {
    let nData = null;
    if(conversation){
        nData = standardInputCon(conversation);
    }
    let storeKey = storeKey(SESSION);

    storage.setItem(
        storeKey,
        nData,
        (error) => {
            if(error){
                if(func) {
                    func(error, null);
                }
            } else {
                if(func) {
                    func(error, data);
                }
            }
        }
    );

    return {

    }
}

/**
 * 保存多个会话,同步更新到redux
 * @returns {{}}
 */
export function saveConversations(conversations) {

    storage.setItem(
        key,
        saveData,
        (error) => {
            if(error){
                if(func) {
                    func(error, null);
                }
            } else {
                d[key] = data;
                if(func) {
                    func(error, data);
                }
            }
        }
    );

    return {

    }
}






