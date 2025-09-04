import Toast from "react-native-root-toast";
import util from "../core/util";
import api from "../core/api";


exports.submitOrderParams = function (data, address){
    var param = {};
    // 收货地址，如果是物流服务
    if (bUserInputAddress() && !address) {
        Toast.show('请选择收货地址！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return;
    }
    // 实体商品
    if (data && data.product && util.getTypeCodeType(data.product.typeCode) == "EntityProduct") {
        //货源到店，则用户需要到渠道商去取货源，地址填渠道商地址
        if (data && data.product && data.product.typeCode == "service") {
            if (data.product.store) {
                param.address = data.product.store.addr;
                param.lng = data.product.store.lng;
                param.lat = data.product.store.lat;
            }
            param.provinceName = data.provinceName ? data.provinceName : "";
            param.provinceCode = data.provinceCode ? data.provinceCode : "";
            param.cityName = data.cityName ? data.cityName : "";
            param.cityCode = data.cityCode ? data.cityCode : "";
            param.areaName = data.areaName ? data.areaName : "";
            param.areaCode = data.areaCode ? data.areaCode : "";
        }

        //货源是物流类型，活动可能是到店或物流，到店传活动地址，物流则让用户自己填地址
        if (data && data.product && data.product.typeCode == "logistics") {
            if (data.addressType == 'user') {
                //用户自己填地址
                if (address) {
                    var province = address.provinceName ? address.provinceName : "";
                    var city = address.cityName ? address.cityName : "";
                    var area = address.areaName ? address.areaName : "";
                    var ad = address.address ? address.address : "";
                    param.address = province + city + area + ad;
                    param.phone = address.phone;
                    param.linkman = address.linkman;
                    param.provinceName = address.provinceName ? address.provinceName : "";
                    param.provinceCode = address.provinceCode ? address.provinceCode : "";
                    param.cityName = address.cityName ? address.cityName : "";
                    param.cityCode = address.cityCode ? address.cityCode : "";
                    param.areaName = address.areaName ? address.areaName : "";
                    param.areaCode = address.areaCode ? address.areaCode : "";
                    //param.userCode = address.userCode;
                } else if (this.newAddress) {
                    var province = this.newAddress.provinceName ? this.newAddress.provinceName : "";
                    var city = this.newAddress.cityName ? this.newAddress.cityName : "";
                    var area = this.newAddress.areaName ? this.newAddress.areaName : "";
                    var ad = this.newAddress.address ? this.newAddress.address : "";
                    param.address = province + city + area + ad;
                    param.phone = this.newAddress.phone;
                    param.linkman = this.newAddress.linkman;

                    param.provinceName = this.newAddress.provinceName ? this.newAddress.provinceName : "";
                    param.provinceCode = this.newAddress.provinceCode ? this.newAddress.provinceCode : "";
                    param.cityName = this.newAddress.cityName ? this.newAddress.cityName : "";
                    param.cityCode = this.newAddress.cityCode ? this.newAddress.cityCode : "";
                    param.areaName = this.newAddress.areaName ? this.newAddress.areaName : "";
                    param.areaCode = this.newAddress.areaCode ? this.newAddress.areaCode : "";
                    //param.userCode =  this.newAddress.userCode;
                } else {
                    Toast.show('生成地址失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            } else if (data.addressType == 'merchant') {
                //用商家自己的地址（活动地址）
                param.address = data.address;
                param.lng = data.lng;
                param.lat = data.lat;
                param.phone = data.phone;
                param.linkman = data.linkman;

                param.provinceName = data.provinceName ? data.provinceName : "";
                param.provinceCode = data.provinceCode ? data.provinceCode : "";
                param.cityName = data.cityName ? data.cityName : "";
                param.cityCode = data.cityCode ? data.cityCode : "";
                param.areaName = data.areaName ? data.areaName : "";
                param.areaCode = data.areaCode ? data.areaCode : "";
            } else if (data.addressType === null) {
                //用户自己填地址
                if (address) {
                    var province = address.provinceName ? address.provinceName : "";
                    var city = address.cityName ? address.cityName : "";
                    var area = address.areaName ? address.areaName : "";
                    var ad = address.address ? address.address : "";
                    param.address = province + city + area + ad;
                    param.phone = address.phone;
                    param.linkman = address.linkman;
                    param.provinceName = address.provinceName ? address.provinceName : "";
                    param.provinceCode = address.provinceCode ? address.provinceCode : "";
                    param.cityName = address.cityName ? address.cityName : "";
                    param.cityCode = address.cityCode ? address.cityCode : "";
                    param.areaName = address.areaName ? address.areaName : "";
                    param.areaCode = address.areaCode ? address.areaCode : "";
                    //param.userCode = address.userCode;
                } else {
                    Toast.show('生成地址失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            } else {
                return;
            }
        }
    } else if (data && data.product && util.getTypeCodeType(data.product.typeCode) == "VirtualProduct") {
        // 定金填写联系方式
        if (data.product.typeCode == 'deposit') {
            if (!this.state.linkman || this.state.linkman.length == 0) {
                Toast.show('请填写购买人姓名', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            if (!this.state.phone || this.state.phone.length == 0) {
                Toast.show('请填写手机号码', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            param.phone = this.state.phone;
            param.linkman = this.state.linkman;
        }
    }

    if (!data || !data.productCode) {
        Toast.show('获取产品信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return;
    }
    if (data) {
        param.productCode = data.productCode;
    }
    //备注
    param.customerOrderMemo = this.state.memo;

    var selectPropertiesStr = this.getSelectPropertiesStr();
    if (!this.state.skuDataMap[selectPropertiesStr]) {
        Toast.show('请选择产品规格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return;
    }

    //获取价格
    if (!data.product) {
        Toast.show('获取价格信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return;
    }
    //价格和数量
    param.price = this.state.skuDataMap[selectPropertiesStr].price;
    if (this.state.buyNum <= 0) {
        Toast.show('购买数量不能少于1', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return;
    }
    if (this.state.buyNum > this.state.selectStockNum) {
        Toast.show('库存数量不足', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return;
    }
    param.num = this.state.buyNum;

    //优惠券代码
    var zekou = 0;
    if (this.state.discounts.length > 0) {
        var arr = []
        for (var i = 0; i < this.state.discounts.length; i++) {
            var item = this.state.discounts[i]
            arr.push(item.id);
            var num = 1;
            if (item.operation && item.operation == "add") {
                num = 1;
            } else if (item.operation && item.operation == "add_and_multiply") {
                num = this.state.buyNum;
            }
            zekou = zekou + item.value * num;
        }

        param.couponIds = JSON.stringify(arr);
    }

    //计算物流价格
    var expressPrice = 0;
    if (this.bUserInputAddress()) {
        expressPrice = this.submitExpress(selectPropertiesStr);
    }
    //总价
    this.totalPay = param.price * param.num - zekou + expressPrice;

    if (data.product && !data.product.name) {
        param.productName = data.title;
    }

    if (data && data.code && data.typeCode && api.d.user) {
        param.eventCode = data.code;
        param.onshelfCode = data.onshelfCode;
        param.skuProperties = selectPropertiesStr;
        if (data.typeCode == "universalRebate") {
            this.setState({status: "loading"});
            api.rebateEventNewSkuOrder(param, this.submitOrderSuccess, this.submitOrderError);
        } else if (data.typeCode == "original") {
            this.setState({status: "loading"});
            api.originalEventNewSkuOrder(param, this.submitOrderSuccess, this.submitOrderError);
        } else if (data.typeCode == "inreward") {
            this.setState({status: "loading"});
            param.inviteCode = this.clerk_code ? this.clerk_code : api.d.user.code;
            api.internalRewardSkuOrderNew(param, this.submitOrderSuccess, this.submitOrderError);
        } else {
            this.setState({status: "loading"});
            api.customer_order_new(param, this.submitOrderSuccess, this.submitOrderError);
        }
    }
}


//获取skumap
exports.skuDataMap = function (propsData){
    var map = {};
    if(!propsData){
        return map;
    }
    var discountPrice = 0;
    if (propsData.product && propsData.product.skus) {
        for (var i = 0; i < propsData.product.skus.length; i++) {
            var item = propsData.product.skus[i];
            var data = {};
            if (map[item.properties]) {
                data = map[item.properties];
                data.stock = item.stock;
                if(item.price !== undefined && item.price !== null){
                    data.price = item.price;
                }
                data.damagePrice = item.damagePrice;
                data.suggestedPriceYuan = item.suggestedPriceYuan;
            } else {
                data.stock = item.stock;
                if(item.price !== undefined && item.price !== null){
                    data.price = item.price;
                }
                data.damagePrice = item.damagePrice;
                data.suggestedPriceYuan = item.suggestedPriceYuan;
                map[item.properties] = data;
            }
        }
    }

    if (propsData.onshelf && propsData.onshelf.onshelfSkus) {
        for (var i = 0; i < propsData.onshelf.onshelfSkus.length; i++) {
            var item = propsData.onshelf.onshelfSkus[i];
            var data = {};
            if (map[item.properties]) {
                data = map[item.properties];
                if(item.price !== undefined && item.price !== null){
                    data.price = item.price;
                }
                data.url = item.url;
                if (item.referencePrice !== undefined && item.referencePrice !== null) {
                    data.referencePrice = item.referencePrice;
                }
            } else {
                if(item.price !== undefined && item.price !== null){
                    data.price = item.price;
                }
                data.url = item.url;
                if (item.referencePrice !== undefined && item.referencePrice !== null) {
                    data.referencePrice = item.referencePrice;
                }
                map[item.properties] = data;
            }
        }
    }

    if (propsData.typeCode == 'universalRebate' && propsData.rebateEventProducts) {
        for (var i = 0; i < propsData.rebateEventProducts.length; i++) {
            var item = propsData.rebateEventProducts[i];
            var data = {};
            if (map[item.skuProperties]) {
                data = map[item.skuProperties];
                data.discountPrice = item.discountPrice;
                data.bonus = item.bonus;
                if(item.price !== undefined && item.price !== null){
                    data.price = item.price;
                }
                discountPrice = item.discountPrice;
                if (item.referencePrice !== undefined && item.referencePrice !== null) {
                    data.referencePrice = item.referencePrice;
                }
            } else {
                data.discountPrice = item.discountPrice;
                discountPrice = item.discountPrice;
                data.bonus = item.bonus;
                if(item.price !== undefined && item.price !== null){
                    data.price = item.price;
                }
                map[item.skuProperties] = data;

                if (item.referencePrice !== undefined && item.referencePrice !== null) {
                    data.referencePrice = item.referencePrice;
                }
            }
        }
    } else if (propsData.typeCode == 'inreward' && propsData.inRewardEventProduct) {
        for (var i = 0; i < propsData.inRewardEventProduct.length; i++) {
            var item = propsData.inRewardEventProduct[i];
            var data = {};
            if (map[item.skuProperties]) {
                data = map[item.skuProperties];
                data.discountPrice = item.discountPrice;
                discountPrice = item.discountPrice;
                data.bonus = item.bonus;
                //data.price = item.price;
                data.managerBonus = item.managerBonus;
                if(item.price !== undefined && item.price !== null){
                    data.price = item.price;
                }
                if (item.referencePrice !== undefined && item.referencePrice !== null) {
                    data.referencePrice = item.referencePrice;
                }
            } else {
                data.discountPrice = item.discountPrice;
                discountPrice = item.discountPrice;
                data.bonus = item.bonus;
                //data.price = item.price;
                if(item.price !== undefined && item.price !== null && item.price !== 0){
                    data.price = item.price;
                }
                data.managerBonus = item.managerBonus;
                if (item.referencePrice !== undefined && item.referencePrice !== null) {
                    data.referencePrice = item.referencePrice;
                }
                map[item.skuProperties] = data;
            }
        }
    } else if (propsData.typeCode == 'original' && propsData.originalEventProducts) {
        for (var i = 0; i < propsData.originalEventProducts.length; i++) {
            var item = propsData.originalEventProducts[i];
            var data = {};
            if (map[item.skuProperties]) {
                data = map[item.skuProperties];
                data.discountPrice = item.discountPrice;
                //data.price = item.price;
                if(item.price !== undefined && item.price !== null  && item.price !== 0){
                    data.price = item.price;
                }
                discountPrice = item.discountPrice;
                if (item.referencePrice !== undefined && item.referencePrice !== null) {
                    data.referencePrice = item.referencePrice;
                }
            } else {
                data.discountPrice = item.discountPrice;
                discountPrice = item.discountPrice;
                //data.price = item.price;
                if(item.price !== undefined && item.price !== null  && item.price !== 0){
                    data.price = item.price;
                }
                if (item.referencePrice !== undefined && item.referencePrice !== null) {
                    data.referencePrice = item.referencePrice;
                }
                map[item.skuProperties] = data;
            }
        }
    }

    return map;
}

//判断用户是否需要填地址
exports.bUserInputAddress = function (data){
    if (data && data.product && data.product.typeCode == "logistics") {
        if (data.addressType == 'user') {
            return true;
        } else if (data.addressType === null) {
            //问题数据，暂时按user处理
            return true;
        }
    }
    return false;
}

//物流行业和蛋糕行业的新增其他sku
exports.otherSku = function (data) {
    if(!data || !data.product || !data.product.attachSpecList || data.product.attachSpecList.length == 0){
        return null;
    }

    let mapList = data.product.attachSpecList;
    let selectMap = {};
    for(let i = 0; i < mapList.length; i++){
        let params = {};
        if(mapList[i].text && mapList[i].values && mapList[i].values.length>0){
            params.text = mapList[i].text;
            params.value = mapList[i].values[0];
            selectMap[mapList[i].text] = params;
        }
    }
    return selectMap;
}

//物流行业和蛋糕行业的新增其他sku,indexObj {mIndex: i, sIndex: j}
exports.otherSkuSelect = function (data, mapData, indexObj) {
    if(!data || !data.product || !data.product.attachSpecList || data.product.attachSpecList.length == 0 || !indexObj){
        return null;
    }
    let mapList = data.product.attachSpecList;
    let selectMap = mapData;
    try{
        for(let i = 0; i < mapList.length; i++){
            let params = {};
            if(mapList[i].text && mapList[i].values && mapList[i].values.length>0){
                if(indexObj.mIndex == i && mapList[i].values[indexObj.sIndex]){
                    params.text = mapList[i].text;
                    params.value = mapList[i].values[indexObj.sIndex];
                    selectMap[mapList[i].text] = params;
                }
            }
        }
    }catch (e) {

    }

    return selectMap;
}


exports.statusMessage = function (str) {
    let messege = '';
    if(str){
        switch (str) {
            case 'OutOfStock':
                messege = '该商品已下架，暂不支持购买'
                break;
            case 'pastDue':
                messege = '该商品已过期，暂不支持购买'
                break;
            case 'Invalid':
                messege = '该商品已失效，暂不支持购买'
                break;
            case 'MerchantHidden':
                messege = '该商品已失效，暂不支持购买'
                break;
            case 'lackStock':
                messege = '库存数量不足'
                break;
            case 'typeInvalid':
                messege = '该商品类型只支持预览，暂不支付购买'
                break;
            default:
                break;

        }
    }
    return messege;
}


exports.submitCheckDetail = function (data,mapData) {
    if(!data || !mapData){
        return '';
    }
    // 2. 商品已下架/过期/失效 都可以购买
    if (data && (data.status == 2 || data.status == 4)) {
        return 'OutOfStock';
    }
    if (data && data.status == 3) {
        return 'pastDue';
    }
    if (data && data.status != 1 || (data.product && data.product.status != 1)) {
        return 'Invalid';
    }
    if (data && data.merchant && data.merchant.hidden == 1) {
        return 'MerchantHidden';
    }
    var stock = stockNum(data);
    if (mapData.buyNum > stock) {
        return 'lackStock';
    }
    //没库存了
    if(stock == 0){
        return 'lackStock';
    }

    // /** 类型码：虚拟商品 */
    // VIRTUAL("virtual", "虚拟商品"),
    //     /** 类型码：订金 */
    //     DEPOSIT("deposit", "订金"),
    //     /** 类型码：实体物流商品 */
    //     LOGISTICS("logistics", "物流商品"),
    //     /** 类型码：到店服务 */
    //     SERVICE("service", "到店服务"),
    //
    //     /** 类型码：生鲜配送 */
    //     FRESH("fresh", "生鲜配送"),
    //     /** 类型码；房地产 */
    //     ESTATE("estate","房地产"),
    //     /** 类型码：旅行路线（复杂版） */
    //     TRAVEL("travel", "旅行路线"),
    //     /** 类型码：旅行路线(简单版) */
    //     ROUTE("route", "旅行路线"),
    //     /** 类型码：景区 */
    //     SCENIC("scenic","景区"),
    //     /** 类型码：烘焙 */
    //     BAKING("baking","烘焙"),
    //     /** 类型码：教培  */
    //     EDUCATION("education","教培"),
    //     /** 类型码；资源库 */
    //     RESOURCES("resources","资源库"),
    //     /** 类型码；家居 */
    //     HOMEFURNISHING("homefurnishing","家居"),
    if (data && data.product && data.product.typeCode) {
        let typeCode = data.product.typeCode;
        if(
            typeCode != 'virtual'
            && typeCode != 'deposit'
            && typeCode != 'logistics'
            && typeCode != 'service'
            && typeCode != 'estate'
            && typeCode != 'fresh'
        ){
            return 'typeInvalid';
        }
    }
    return '';
}

exports.submitCheck = function (data,mapData) {
    if(!data || !mapData){
        return '';
    }
    // 2. 商品已下架/过期/失效 都可以购买
    if (data && (data.status == 2 || data.status == 4)) {
        return 'OutOfStock';
    }
    if (data && data.status == 3) {
        return 'pastDue';
    }
    if (data && data.status != 1 || (data.product && data.product.status != 1)) {
        return 'Invalid';
    }
    if (data && data.merchant && data.merchant.hidden == 1) {
        return 'MerchantHidden';
    }
    if (mapData.buyNum > mapData.selectStockNum) {
        return 'lackStock';
    }
    if (mapData.selectStockNum == 0) {
        return 'lackStock';
    }
    // /** 类型码：虚拟商品 */
    // VIRTUAL("virtual", "虚拟商品"),
    //     /** 类型码：订金 */
    //     DEPOSIT("deposit", "订金"),
    //     /** 类型码：实体物流商品 */
    //     LOGISTICS("logistics", "物流商品"),
    //     /** 类型码：到店服务 */
    //     SERVICE("service", "到店服务"),
    //
    //     /** 类型码：生鲜配送 */
    //     FRESH("fresh", "生鲜配送"),
    //     /** 类型码；房地产 */
    //     ESTATE("estate","房地产"),
    //     /** 类型码：旅行路线（复杂版） */
    //     TRAVEL("travel", "旅行路线"),
    //     /** 类型码：旅行路线(简单版) */
    //     ROUTE("route", "旅行路线"),
    //     /** 类型码：景区 */
    //     SCENIC("scenic","景区"),
    //     /** 类型码：烘焙 */
    //     BAKING("baking","烘焙"),
    //     /** 类型码：教培  */
    //     EDUCATION("education","教培"),
    //     /** 类型码；资源库 */
    //     RESOURCES("resources","资源库"),
    //     /** 类型码；家居 */
    //     HOMEFURNISHING("homefurnishing","家居"),
    if (data && data.product && data.product.typeCode) {
        let typeCode = data.product.typeCode;
        if(
            typeCode != 'virtual'
            && typeCode != 'deposit'
            && typeCode != 'logistics'
            && typeCode != 'service'
            && typeCode != 'estate'
            && typeCode != 'fresh'
        ){
            return 'typeInvalid';
        }
    }
    return '';
}


var stockNum = function (data) {
    var stock = 0;
    if (data.product && data.product.skus) {
        for (var i = 0; i < data.product.skus.length; i++) {
            var item = data.product.skus[i];
            stock += item.stock;
        }
    }
    return stock;
}
