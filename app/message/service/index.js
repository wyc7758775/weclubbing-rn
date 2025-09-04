//获取我的职员列表
import http from "../../core/http";
import constant from "../../core/constant";
import Toast
    from "react-native-root-toast";

/**
 * 获取我的管理员列表
 * groupId 群ID
 * @param success
 * @param error
 */
exports.im_group_groupAdmins = function(groupId, success, error) {
    var params = {};
    params.groupId = groupId;
    http.get(
        constant.IM_URL + '/multiple/groups/groupAdmins',
        params,
        success,
        error
    );
};

/**
 * 添加群管理员
 * groupId 群ID
 * userId用户ID
 * @param success
 * @param error
 */
exports.im_group_addGroupAdmin = function(groupId, userId, success, error) {
    var params = {};
    params.groupId = groupId;
    params.userId = userId;
    http.post(
        constant.IM_URL + '/multiple/groups/addGroupAdmin',
        params,
        success,
        error
    );
};

/**
 * 移除群管理员
 * groupId 群ID
 * userId用户ID
 * @param success
 * @param error
 */
exports.im_group_deletGroupAdmin = function(groupId, userId, success, error) {
    var params = {};
    params.groupId = groupId;
    params.userId = userId;
    http.post(
        constant.IM_URL + '/multiple/groups/deleteGroupAdmin',
        params,
        success,
        error
    );
};

/**
 * 缓存接口
 */
exports.redis_version = function(key, success, error) {
    var params = {};
    params.key = key;
    http.get(
        constant.REDISVERSION,
        params,
        success,
        error
    );
};

/**
 * 群红包支付
 * @param params
 * @param success
 * @param error
 */
exports.group_pay = function(params, success, error) {
    let url = constant.IM_GROUP_PAY_CALLPAY;
    if(constant.PAY_OFF == "test"){
        url = constant.ATEST_CALLPAY;
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

/**
 * 群收款
 * @param params
 * @param success
 * @param error
 */
exports.group_pay_callIncome = function(params, success, error) {
    http.post(
        constant.IM_GROUP_PAY_CALLINCOME,
        params,
        success,
        error
    );
};

/**
 * 群红包状态
 * @param params
 * @param success
 * @param error
 */
exports.group_pay_income_status = function(relationCode, toUserId, success, error) {
    var params = {};
    params.relationCode = relationCode;
    params.toUserId = toUserId;
    http.get(
        constant.IM_GROUP_PAY_INCOME_STATUS,
        params,
        success,
        error
    );
};

/**
 * 红包获取记录分页
 * @param params
 * @param success
 * @param error
 */
exports.group_pay_income_page = function(params, success, error) {
    http.get(
        constant.IM_GROUP_PAY_INCOME_PAGE,
        params,
        success,
        error
    );
};

exports.getMerchantConfig = function({
                                         merchantCode, type = 'applyClerkAudit', code = 'apply.clerk.audit'
                                     }, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/merchant/config/value/get',
        { merchantCode, type, code},
        success,
        error
    );
};

exports.setMerchantConfig = function({
                                         merchantCode, type = 'applyClerkAudit', code = 'apply.clerk.audit', value
                                     }, success, error) {
    http.post(
        constant.REMOTE_URL + '/biz/merchant/config/value/set',
        {
            merchantCode, type, code, value
        },
        success,
        error
    );
};

/**
 * 获取商品详情
 * @param success
 * @param error
 */
exports.getEventInfo = function(params,success,error) {
    let url = constant.ORDER_URL + '/event/info';
    http.get(
        url,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 批量添加群成员
 * @param groupId 群ID
 * @param users 包含用户ID与名片ID的键值对
 * @param success
 * @param error
 */
exports.postMultipleGroupsAddMembers = function(params,success,error) {
    http.post(
        constant.IM_MULTIPLE_GROUP_ADDMEMBERS,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 企业名片列表
 * @param groupId
 * @param merchantCode
 * @param userId
 * @param condition 查询条件('all':全部; 'never':从未进入任意企业群; 'current':未进当前群)
 * @param index 第几页
 * @param limit 每页几条
 * @param success
 * @param error
 */
exports.getMultipleGroupsClerkPage = function(params,success,error) {
    http.get(
        constant.IM_MULTIPLE_GROUP_CLERKPAGE,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 创建群
 * @param groupname 群名称
 * @param owner 群主ID
 * @param type 群类型（1.企业群，2.业务群，3.代理群）
 * @param maxusers 群最大人数
 * @param desc 群描述
 * @param merchantCode 商家CODE
 * @param headimg 群头像(非)
 * @param tags 群标签(非)
 * @param success
 * @param error
 */
exports.postMultipleGroupsCreate = function(params,success,error) {
    http.post(
        constant.IM_MULTIPLE_GROUP_CREATE,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 批量删除群成员
 * @param success
 * @param error
 */
exports.postMultipleGroupsDelMembers = function(params,success,error) {
    http.post(
        constant.IM_MULTIPLE_GROUP_DELMEMBERS,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 删除群
 * @param success
 * @param error
 */
exports.postMultipleGroupsDelede = function(params,success,error) {
    http.post(
        constant.IM_MULTIPLE_GROUP_DELETE,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 群成员列表
 * @param success
 * @param error
 */
exports.getMultipleGroupsGroupUserPage = function(params,success,error) {
    http.get(
        constant.IM_MULTIPLE_GROUP_GROUPUSERPAGE,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 企业群申请新增
 * @param success
 * @param error
 */
exports.postMultipleGroupsMerchantGroupApplyAdd = function(params,success,error) {
    http.post(
        constant.IM_MULTIPLE_GROUP_MERCHANTGROUPAPPLYADD,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 企业群申请(通过、拒绝)
 * @param success
 * @param error
 */
exports.postMultipleGroupsMerchantGroupApplyAudit = function(params,success,error) {
    http.post(
        constant.IM_MULTIPLE_GROUP_MERCHANTGROUPAPPLYAUDIT,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            Toast.show(message, {duration: Toast.durations.SHORT, position: -120});
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 企业群申请删除
 * @param success
 * @param error
 */
exports.getMultipleGroupsMerchantGroupApplyDel = function(params,success,error) {
    http.get(
        constant.IM_MULTIPLE_GROUP_MERCHANTGROUPAPPLYDEL,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 企业群申请列表
 * @param success
 * @param error
 */
exports.getMultipleGroupsMerchantGroupApplyPage = function(params,success,error) {
    console.log(constant.IM_MULTIPLE_GROUP_MERCHANTGROUPAPPLYPAGE);
    http.get(
        constant.IM_MULTIPLE_GROUP_MERCHANTGROUPAPPLYPAGE,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 某个企业的企业群列表
 * @param success
 * @param error
 */
exports.getMultipleGroupsMerchantGroupList = function(params,success,error) {
    http.get(
        constant.IM_MULTIPLE_GROUP_MERCHANTGROUPLIST,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 用户进入某个企业群列表
 * @param success
 * @param error
 */
exports.getMultipleGroupsUserInGroupList = function(params,success,error) {
    http.get(
        constant.IM_MULTIPLE_GROUP_USERINGROUPLIST,
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};

/**
 * 获取企业列表
 * @param success
 * @param error
 */
exports.getMerchantBranchListAll = function(params,success,error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/branch/list/all/but/branch/not/all',
        params,
        (status, resultCode, message, data)=>{
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
}

/**
 *  获取名片企业列表
 * @param success
 * @param error
 */
exports.getClerkMineListByFilter = function(skip,limit,success,error) {
    let params = {};
    params.skip = skip;
    params.limit = limit;
    http.get(
        constant.REMOTE_URL + "/biz/user/merchant/clerk/mine/listByFilter",
        params,
        success,
        error
    );
}

/**
 *  添加快捷消息
 * @param success
 * @param error
 */
exports.postQuickMsgInsert = ({
                                    content,
                               }) => {
    return new Promise((resolve, reject) => {
        http.post(
            constant.IM_QUICK_MSG_INSERT,
            {
                content
            },
            (status, resultcode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultcode, message, data) => {
                reject(message)
            }
        )
    })
}

/**
 *  删除快捷消息
 * @param success
 * @param error
 */
exports.postQuickMsgDelete = ({
                               id,
                           }) => {
    return new Promise((resolve, reject) => {
        http.post(
            constant.IM_QUICK_MSG_DELETE,
            {
                id
            },
            (status, resultcode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultcode, message, data) => {
                reject(message)
            }
        )
    })
}

/**
 *  快捷消息列表
 * @param success
 * @param error
 */
exports.getQuickMsgList = ({
                               userId,
                              }) => {
    return new Promise((resolve, reject) => {
        http.get(
            constant.IM_QUICK_MSG_LIST,
            {
                userId
            },
            (status, resultcode, message, data) => {
                if (data) {
                    resolve(data)
                } else {
                    reject(null)
                }
            },
            (status, resultcode, message, data) => {
                reject(message)
            }
        )
    })
}

/**
 *  修改快捷消息
 * @param success
 * @param error
 */
exports.postQuickMsgUpdate = function(id,content,success,error) {
    let params = {};
    params.id = id;
    params.content = content;
    http.post(
        constant.IM_QUICK_MSG_UPDATE,
        params,
        success,
        error
    );
}
