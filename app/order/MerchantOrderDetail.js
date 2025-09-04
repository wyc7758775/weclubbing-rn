import NavView from "../core/NavView";
import React from 'react';
import MultiView from "../component/multiview/index";
import {
    Image,
    TouchableOpacity,
    View,
    Clipboard,
    DeviceEventEmitter,
    ListView,
    Linking
} from "react-native";

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import ScrollView from "../component/scrollview/index";
import TitleBar from "../component/TitleBar";
import * as Display from "../core/Display";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import TextInput from '../component/textinput/index';
import api from "../core/api";
import * as press from "../core/press";
import constant from "../core/constant";
import util from "../core/util";
import PopupWindow from "../component/PopupWindow";
import QRCode from 'react-native-qrcode-svg';
import DropDownMenu from "../component/DropDownMenu";
import * as MerchantUtilMap from "../MerchantUtilMap";
import MediaView from "../component/MediaView";
import PopupTips from "../component/PopupTips";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive"
import OrderAddressView from "./tool/OrderAddressView";
import OrderWordsView from "./tool/OrderWordsView";
import OrderJuanView from "./tool/OrderJuanView";
import OrderLogic from "./tool/OrderLogic";
import OrderPdView from "./tool/OrderPdView";
import OrderView from "./tool/OrderView";
import OrderStatusView from "./tool/OrderStatusView";
import OrderUserInfoView from "./tool/OrderUserInfoView";
import OrderExpressView from "./tool/OrderExpressView";
import OrderChannelAddrView from "./tool/OrderChannelAddrView";
import OrderVirtualJuanView from "./tool/OrderVirtualJuanView";
import OrderAfterSaleInfoView from "./tool/OrderAfterSaleInfoView";
import OrderAfterSaleExpressView from "./tool/OrderAfterSaleExpressView";
import OrderBottomMorePop from "./tool/OrderBottomMorePop";
import ProductAfterService from "./ProductAfterService";
import { getUserOrderDetail } from '../pages/OrderManage/apis'
import OrderLinkMam from "../pages/OrderManage/components/orderLinkMan";


// /** 状态：无效（用户主动取消或订单超时） */
// public static final int STATUS_DISABLE = 0;
// /** 状态：待付款 */
// public static final int STATUS_PAY = 1;
// /** 状态：已付款 */
// public static final int STATUS_ACTIVE = 2;
// /** 状态：已完成 */
// public static final int STATUS_FINISHED = 3;
// /** 状态：已取消 （售后完成后的订单取消）*/
// public static final int STATUS_CANCELED = 4;
// /** 状态：挂起 （售后过程中）*/
// public static final int STATUS_PAUSE = 5;


// 商家订单详情
class MerchantOrderDetail extends NavView {
    constructor(props) {
        super(props)
        const navParams = this.props.navigation.state.params
        this.ds = new ListView.DataSource({ rowHasChanged: (r1, r2) => r1 !== r2 });
        this.orderCode = "";
        if (navParams && navParams.orderCode) {
            this.orderCode = navParams.orderCode;
        }

        this.permissionCode = null;
        if (navParams && navParams.permissionCode) {
            this.permissionCode = navParams.permissionCode;
        }

        this.merchantCode = null;
        if (api.d.user && api.d.user.merchantCode) {
            this.merchantCode = api.d.user.merchantCode;
        }

        if (this.permissionCode) {
            this.merchantCode = this.permissionCode;
        }
        let orderData = navParams.orderData || null

        let isMergeOrder = (orderData && orderData.pageKey && orderData.pageKey === 'MerchantOrderManagerIssueTab') ? 0 : 1
        this.state = {
            status: "content",
            data: orderData,
            pay: 0,
            showQrcode: false,
            expressDetail: null,
            mapArray: [],
            mapTitle: [],
            showMapSelect: false,
            showCopyPathwayLine: false,
            copyPathwayStrArr: [],
            bUserUploadReturnInfo: false, // 买家是否上传物流信息
            title: '',
            description: '',
            bShowExpressVirInput: false,
            logisticsNumVirtual: '',
            bottomBarHeight: 0, // 标题栏高度
            isMergeOrder: isMergeOrder,
        }

        this.isLoadingOrderInfo = false
    }

    componentDidMount() {
        //收到监听
        this.load();
        this.taskReloadl = DeviceEventEmitter.addListener('taskMerchantManage', this.taskReloadEvent);

        //设置订单已读
        if (this.orderCode) {
            api.store_order_set_read(this.orderCode, MessagePushServiceReceive.messageReq());
        }

        //标记已读不再提示
        if (api.d.merchantOrderNotice) {
            for (var orderCode in api.d.merchantOrderNotice) {
                if (orderCode == this.orderCode) {
                    delete api.d.merchantOrderNotice[orderCode];
                    api.save("merchantOrderNotice", api.d.merchantOrderNotice, () => { });
                    break;
                }
            }
        }

        // 是否可以发消息
        this.canTouch = true;

    }

    componentWillUnmount() {
        // 移除监听
        this.taskReloadl.remove();
    }

    taskReloadEvent = (e) => {

        this.load();
    }

    load = () => {
        if (this.orderCode) {
            this.isLoadingOrderInfo = true;
            this.setState({ status: "loading", bUserUploadReturnInfo: false });
            getUserOrderDetail({ orderCodes: this.orderCode, mergeOrder: this.state.isMergeOrder }, this.loadOrderSuccess, this.loadOrderError)
            // api.customer_order_info(this.orderCode,this.loadOrderSuccess,this.loadOrderError)
        }
    }

    loadOrderSuccess = (status, resultCode, message, data) => {
        this.isLoadingOrderInfo = false;
        if (data) {
            var title = '';
            var description = '';
            if (data.variables) {
                for (var i = 0; i < data.variables.length; i++) {
                    if (data.variables[i].keyName == 'event_title') {
                        title = data.variables[i].value;
                    } else if (data.variables[i].keyName == 'event_description') {
                        description = data.variables[i].value;
                    }
                }
            }

            this.setState({ data: data, status: "content", title: title, description: description });
            this.textMapInstalled();
            //获取物流信息
            var variables = data ? data.variables : [];
            for (var i = 0; i < variables.length; i++) {
                var item = variables[i];
                if (item.keyName == "tracking_number") {
                    //expressDetail = "物流单号:" + item.value;
                    this.loadExpress(item.value);
                    break;
                }
            }
            if (data.afterSale) {
                for (var i = 0; i < data.afterSale.replys.length; i++) {
                    if (data.afterSale.replys[i].typeCode == 'upload_return_info' && data.afterSale.status !== 5) {
                        this.setState({ bUserUploadReturnInfo: true });
                        return;
                    }
                }
            }
        } else {
            this.setState({ status: "content" });
        }
    }

    loadOrderError = (status, resultCode, message, data) => {
        this.isLoadingOrderInfo = false;
        this.setState({ status: "content" });
    }

    onBottomBarLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        if (this.state.bottomBarHeight == 0) {
            this.setState({ bottomBarHeight: height });
        }
    }

    copy = (data) => {
        if (data) {
            Clipboard.setString(data);
            Toast.show('已复制', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    copyStr = (str) => {
        if (str) {
            Clipboard.setString(str);
            Toast.show('已复制', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    btnBottomMore = () => {
        if (this.bottomPopRef) {
            this.bottomPopRef.show();
        }
    }

    showCode = () => {
        this.setState({ showQrcode: true });
    }

    closeCode = () => {
        this.setState({ showQrcode: false });
    }

    openExpress = (expressCode) => {
        if (expressCode) {
            this.openView("ExpressDetail", { expressCode: expressCode });
        } else {
            Toast.show('暂无物流信息', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    ///获取物流信息
    loadExpress = (code) => {
        if (code) {
            api.tracking_search(code, this.loadExpressSuccess, this.loadExpressError)
        }
    }

    loadExpressSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ expressDetail: data });
        }
    }

    loadExpressError = (status, resultCode, message, data) => {
    }

    btnStoreReceive = () => {
        util.AlertDialog("卖家确认收货", "是否确认收货", this.receive);
    }

    receive = () => {
        if (this.state.data && this.state.data.items[0].afterSale) {
            var content = {};
            content.content = '确认收货';
            var params = {};
            params.afterSaleCode = this.state.data.items[0].afterSale.code;
            params.typeCode = 'store_receive';
            params.content = JSON.stringify(content);
            params.userCode = api.d.user.code;
            params.url = null;
            this.setState({ status: "loading" });
            api.after_sale_reply(params, this.receiveOrderSuccess, this.receiveOrderError);
        }
    }

    receiveOrderSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        DeviceEventEmitter.emit('taskMerchantManage');
        Toast.show('收货成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.exitView();
    }

    receiveOrderError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show('收货失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    //是否是渠道商
    getIsChannel = () => {
        if (this.state.data && this.state.data.storeCode && this.merchantCode) {
            if (this.merchantCode == this.state.data.storeCode) {
                return true;
            } else {
                return false;
            }
        }
        return false;
    }

    //是否是代理商
    getIsOnshelfStore = () => {
        if (this.state.data && this.state.data.onshelfStoreCode && this.merchantCode) {
            if (this.merchantCode == this.state.data.onshelfStoreCode) {
                return true;
            } else {
                return false;
            }
        }
        return false;
    }

    ///提交确认收货
    takeComfirmExpress = () => {
        util.AlertDialog("提示", "确认收货后将会自动完成订单。", this.takeComfirm)
    }

    takeComfirm = () => {
        if (this.state.data && this.state.data.code) {
            this.setState({ status: "loading" })
            api.customer_order_finish(this.state.data.code, this.orderSuccess, this.orderError)
        }
    }

    orderSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content" })
        DeviceEventEmitter.emit("taskMerchantManage")
        Toast.show('确认收货成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        this.load()
    }

    orderError = (status, resultCode, message, data) => {
        this.setState({ status: "content" })
        Toast.show('确认收货失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    }

    //status=2,已付款 button view
    getPayStatusButtonArr = (buttonArr) => {
        if (!this.state.data) {
            return null;
        }

        var express = false;
        if (this.state.data && this.state.data.trackingNumberExist) {
            express = true;
        }
        const goodItemData = this.state.data.items[0]
        var isChannel = this.getIsChannel();
        var isOnshelfStore = this.getIsOnshelfStore();

        if (this.state.data && util.getTypeCodeType(this.state.data.items[0].typeCode) == 'EntityProduct') {
            //判断是否显示发货
            var bShowExpress = false;
            if (this.state.data && this.state.data.items[0].typeCode == "logistics" && isChannel) {
                bShowExpress = true;
                //自卖到店不显示发货
                if (this.state.data.addressType && this.state.data.addressType == 'merchant' && isOnshelfStore) {
                    bShowExpress = false;
                }
            }

            //判断是否显示扫描核销
            var bShowCheckJuan = false;
            //渠道商设置到店商品， 用户到渠道商扫码核销
            if (this.state.data && this.state.data.items[0].typeCode == "service" && this.state.data.addressType == 'merchant' && isChannel) {
                bShowCheckJuan = true;
            }

            //渠道商设置物流，代理商设置到店， 用户到代理商扫码核销
            if (this.state.data && this.state.data.items[0].typeCode == "logistics" && this.state.data.addressType == 'merchant' && isOnshelfStore) {
                bShowCheckJuan = true;
            }

            //到店的扫码核销操作
            if (bShowCheckJuan) {
                if (isChannel && isOnshelfStore) {
                    //自卖
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.submitCheckJuan, '扫码核销', 'blue_border')}
                        </View>
                    )
                }// 寄到用户物流
                 else if (this.state.data.items[0].typeCode == "service" && this.state.data.addressType == 'merchant' && isChannel) {
                    //渠道商设置到店商品， 用户到渠道商扫码核销
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.submitCheckJuan, '扫码核销', 'blue_border')}
                        </View>
                    )
                } else if (this.state.data.items[0].typeCode == "logistics" && this.state.data.addressType == 'merchant' && isOnshelfStore) {
                    //渠道商设置物流，代理商设置到店， 用户到代理商扫码核销
                    if (express) {
                        if (this.state.data.isSigned == 0) {
                            buttonArr.push(
                                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                                    {this.getBottomButtom(this.submitSignOrder, '签收', 'blue_border')}
                                </View>
                            )
                        } else {
                            buttonArr.push(
                                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                                    {this.getBottomButtom(this.submitCheckJuan, '扫码核销', 'blue_border')}
                                </View>
                            )
                        }
                    } else {
                        console.warn('5')
                        //品牌厂家未发货
                    }
                }
            }

            if (goodItemData && goodItemData.typeCode == "logistics" && this.state.data.addressType == 'user' && this.state.data.toShop
                && (!this.getIsChannel() || this.getIsOnshelfStore())
            ) {
                // 是否发货
                let express = this.state.data.trackingNumberExist
                if (express) {
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.takeComfirmExpress, '确认收货', 'blue_border')}
                        </View>
                    )
                }
            }

            // 物流操作
            if (bShowExpress) {
                if (this.state.data.isSigned == 1 && !(isChannel && isOnshelfStore)) {
                    // 代理已签收
                } else if (!express) {
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.submitExpress, '发货', 'blue')}
                        </View>
                    )
                }
            }
        } else if (this.state.data && util.getTypeCodeType(this.state.data.items[0].typeCode) == 'VirtualProduct') {
            if (this.state.data.items[0].typeCode == 'virtual') {
                if (isChannel) {
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.btnExpressVirtual, '输入串码', 'blue_border')}
                        </View>
                    )
                }
            }
        }
    }

    callPhone = (phone) => {
        Linking.canOpenURL("tel:" + phone).then(supported => {
            if (supported) {
                return Linking.openURL("tel:" + phone);
            }
        }).catch((err) => {
        });
    }

    //退换货
    afterSale = () => {
        if (this.state.data == null || this.state.data == undefined) {
            return;
        }
        if (this.state.data && this.state.data.items[0].afterSale) {
            var typName = this.state.data.items[0].afterSale.typeCodeName ? this.state.data.items[0].afterSale.typeCodeName : "";
            var reason = this.state.data.items[0].afterSale.title ? this.state.data.items[0].afterSale.title : "";
            var description = this.state.data.items[0].afterSale.description ? this.state.data.items[0].afterSale.description : "无";
            var urls = [];
            if (this.state.data.items[0].afterSale.url) {
                try {
                    urls = JSON.parse(this.state.data.items[0].afterSale.url);
                } catch (e) {

                }

            }
            let dataList = this.ds.cloneWithRows(urls);
            var price = this.state.data.totalPriceYuan;
            var afterSaleCreatTime = this.state.data.items[0].afterSale.createdTime;

            return (
                <View style={[{
                    width: Display.w1(345), backgroundColor: "#ffffff", borderRadius: Display.w1(15),
                    marginHorizontal: Display.w1(15), paddingVertical: Display.w1(16), paddingHorizontal: Display.w1(12)
                }]}>
                    <View style={[styles.line, styles.middle, { height: Display.w1(40) }]}>
                        <TextView style={{ fontSize: 14, color: "#323232" }}>退款金额</TextView>
                        <View style={styles.flex} />
                        <TextView style={{ fontSize: 12, color: '#fb5c56' }}>¥{price}</TextView>
                    </View>
                    <Divider backgroundColor={"#f4f4f4"} />
                    <View style={[styles.line, styles.middle, { height: Display.w1(40) }]}>
                        <TextView style={{ fontSize: 14, color: "#323232" }}>申请时间</TextView>
                        <View style={styles.flex} />
                        <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>{util.format(afterSaleCreatTime, "YYYY年MM月DD日 HH:mm:ss")}</TextView>
                    </View>
                    <Divider backgroundColor={"#f4f4f4"} />
                    <View style={[styles.center, { marginVertical: Display.w1(15) }]}>
                        <TextView style={{ fontSize: 14, color: "#323232" }}>{typName}理由</TextView>
                        <TextView style={[styles.fontNomal12]}>{reason}</TextView>
                    </View>
                    <Divider backgroundColor={"#f4f4f4"} />
                    <View style={[styles.center, { marginVertical: Display.w1(15) }]}>
                        <TextView style={{ fontSize: 14, color: "#323232" }}>退换说明</TextView>
                        <TextView style={[styles.fontNomal12]}>{description}</TextView>
                    </View>
                    <Divider backgroundColor={"#f4f4f4"} />
                    {
                        urls && urls.length > 0 ?
                            <View style={{ marginTop: Display.w1(15) }}>
                                <TextView style={[{ fontSize: 14, color: "#323232" }, { marginBottom: Display.w1(10) }]}>照片凭证</TextView>
                                <ListView dataSource={dataList}
                                    renderRow={(data) => {
                                        return (
                                            <View style={{ marginRight: Display.w1(8) }}>
                                                <MediaView width={Display.w1(102)} height={Display.w1(102)} borderWidth={Display.w1(4)} source={api.toSource(data)} list={urls}
                                                    index={data.index} data={data.index} />
                                            </View>

                                        );
                                    }}
                                    removeClippedSubviews={false}
                                    contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', width: constant.WINDOW.width - Display.w1(30) }}
                                    scrollEnabled={false} />
                            </View> : null
                    }
                </View>
            )

        } else {
            return null;
        }
    }

    submit = () => {
        if (this.passwordPopup && this.state.data && this.state.data.totalPrice != undefined && this.state.data.totalPrice != null) {
            this.passwordPopup.CheckBeforeTrading(this.state.data.totalPrice);
        } else {
            Toast.show('支付验证出错', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    //提交虚拟code
    submitExpressVirtual = (data) => {
        this.setState({ bShowExpressVirInput: false, logisticsNumVirtual: '' });
        if (this.state.data && this.state.logisticsNumVirtual.length > 0) {
            this.setState({ status: "loading" });
            api.customer_order_tracking_number(this.state.data.code, this.state.logisticsNumVirtual, this.ExpressSuccess, this.ExpressError);
        } else {
            Toast.show('请填写单号', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    ExpressSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        DeviceEventEmitter.emit('taskMerchantManage');
        Toast.show('提交单号成功', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM });
    }
    ExpressError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show('提交单号失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    btnExpressVirtual = () => {
        if (this.state.data) {
            if (!this.state.bShowExpressVirInput) {
                this.setState({ bShowExpressVirInput: true });
            } else {
                this.setState({ bShowExpressVirInput: false });
            }
        }
    }

    //提交物流信息
    submitExpress = () => {
        this.openView("SubmitLogisticsNumber", { orderData: this.state.data, type: 0 });
        // this.openView("SubmitLogisticsNumber", { orderCode: this.state.data.code, type: 0 });
    }

    submitSignOrder = () => {
        if (this.state.data && this.state.data.code) {
            if (this.tipRef) {
                this.tipRef.show("提示",
                    "是否确认签收",
                    "取消",
                    "确认",
                    () => {
                        this.setState({ status: 'loading' });
                        api.customer_order_sign(this.state.data.code,
                            (status, resultCode, message, data) => {
                                DeviceEventEmitter.emit("taskMerchantManage");
                                Toast.show('签收成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                this.setState({ status: 'content' });
                                this.load();
                            },
                            (status, resultCode, message, data) => {
                                this.setState({ status: 'content' });
                                Toast.show('签收失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                            }
                        );
                    },
                    () => {
                        this.tipRef.close();
                    });
            }
        }
    }

    //提交验证券码
    submitCheckJuan = () => {
        this.openView("Scan", { orderCode: this.state.data.code, type: 1 });
    }

    hideOrder = () => {
        util.AlertDialog('提示', '是否确认删除订单', this.hideTask);
    }

    hideTask = () => {
        if (this.state.data) {
            api.customer_order_hide(this.state.data.code, this.hideOrderSuccess, this.hideOrderError);
        }
    }

    hideOrderSuccess = (status, resultCode, message, data) => {
        Toast.show('删除成功！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        DeviceEventEmitter.emit("taskMerchantManage");
        this.exitView();
    }

    hideOrderError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    AfterSaleUploadLogisticsInfo = () => {
        this.openView('UploadLogisticsInfo', { data: this.state.data });
    }

    btnStoreReceive = () => {
        util.AlertDialog("确认收到退货", "是否确认收到退货", this.receive);
    }

    receive = () => {
        if (this.state.data && this.state.data.items[0].afterSale) {
            var content = {};
            content.content = '确认收货';
            var params = {};
            params.afterSaleCode = this.state.data.items[0].afterSale.code;
            params.typeCode = 'store_receive';
            params.content = JSON.stringify(content);
            params.userCode = api.d.user.code;
            params.url = null;
            this.setState({ status: "loading" });
            api.after_sale_reply(params, this.receiveOrderSuccess, this.receiveOrderError);
        }
    }

    receiveOrderSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        DeviceEventEmitter.emit('taskMerchantManage');
        Toast.show('收货成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    receiveOrderError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show('收货失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    resetMessege = () => {
        this.canTouch = true;
    }

    btnCencalAfterSale = () => {
        util.AlertDialog("取消申请", "是否取消申请", this.cencalOrder);
    }

    cencalOrder = () => {
        if (this.state.data && this.state.data.items[0].afterSale) {
            this.setState({ status: "loading" });
            var params = {};
            params.afterSaleCode = this.state.data.items[0].afterSale.code
            api.customer_order_cancel_complain(params, this.cencalOrderSuccess, this.cencalOrderError);
        }
    }

    cencalOrderSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        DeviceEventEmitter.emit('taskMerchantManage');
        Toast.show('取消申请成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    cencalOrderError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show('取消申请失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    //联系买家
    sendMessegeUser = () => {
        if (this.canTouch) {
            if (this.state.data && this.state.data.user) {
                this.canTouch = false;
                util.sendMessege(this.state.data.user.id, this.resetMessege, this.state.data.user.nickname);
            }
        }
    }

    //联系渠道
    sendMessegeStore = () => {
        if (this.canTouch) {
            if (this.state.data && this.state.data.store) {
                this.canTouch = false;
                util.sendMessege(this.state.data.store.userId, this.resetMessege);
            }
        }
    }

    //联系代理
    sendMessegeOnself = () => {
        if (this.canTouch) {
            if (this.state.data && this.state.data.onshelfStore) {
                this.canTouch = false;
                util.sendMessege(this.state.data.onshelfStore.userId, this.resetMessege);
            }
        }
    }

    getBottomButtom = (onPressFun, text, type) => {
        if (type == 'gray') {
            return (
                <TouchableOpacity onPress={press.onPress(onPressFun, this.state.data)} activeOpacity={0.9} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), borderWidth: 1, borderColor: '#808080', borderRadius: Display.w1(28) }]}>
                    <TextView style={{ fontSize: 12, color: '#808080' }}>{text}</TextView>
                </TouchableOpacity>
            );
        }
        if (type == 'blue') {
            return (
                <TouchableOpacity onPress={press.onPress(onPressFun, this.state.data)} activeOpacity={0.9} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), backgroundColor: global_mainColor.mainColor, borderRadius: Display.w1(28) }]}>
                    <TextView style={{ fontSize: 12, color: '#fff' }}>{text}</TextView>
                </TouchableOpacity>
            );
        }
        if (type == 'blue_border') {
            return (
                <TouchableOpacity onPress={press.onPress(onPressFun, this.state.data)} activeOpacity={0.9} style={[styles.centerView, { padding: Display.w1(4), minWidth: Display.w1(80), height: Display.w1(28), borderWidth: 1, borderColor: global_mainColor.mainColor, borderRadius: Display.w1(28) }]}>
                    <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>{text}</TextView>
                </TouchableOpacity>
            );
        }
    }

    orderSubmit = () => {
        if (!this.state.data) {
            return null;
        }

        var status = this.state.data.status;

        //是否是渠道商
        var isChannel = this.getIsChannel();

        //是否是代理商
        var isOnshelfStore = this.getIsOnshelfStore();

        //发给代理商，（是渠道商，且不是自卖）如果是用户就发给买的
        var isMessegeOnshelf = isChannel && !isOnshelfStore
        //发给用户
        var isMessegeUser = isOnshelfStore
        //发给渠道商
        var isMessegeChannel = !isChannel && isOnshelfStore

        var buttonArr = [];

        //操作按钮
        if (status == 2) {
            this.getPayStatusButtonArr(buttonArr);
        }

        //售后操作
        if ((status == 2 || status == 5) && this.state.data.items[0].afterSale) {
            var afterSale = this.state.data.items[0].afterSale;

            if (isChannel && afterSale.status == 1) {
                buttonArr.push(
                    <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                        {this.getBottomButtom(this.agreeSale, '同意', 'blue_border')}
                    </View>
                );
                buttonArr.push(
                    <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                        {this.getBottomButtom(this.btnRefusedSale, '拒绝', 'gray')}
                    </View>
                );
            }

            var bMineUploadLogistics = OrderLogic.IsMineUploadLogisticsAfterSale(this.state.data, this.merchantCode, 'merchant');
            if (afterSale && (afterSale.status == 2 || afterSale.status == 4) && afterSale.typeCode == 'return_order') {
                //是否是商家退货
                if (bMineUploadLogistics) {
                    //检测物流信息
                    var express = false;
                    if (afterSale && afterSale.replys) {
                        for (var i = 0; i < afterSale.replys.length; i++) {
                            var item = afterSale.replys[i];
                            //判断是否已经开始物流流程
                            if (item.typeCode == "upload_return_info" && item.content) {
                                express = true;
                                break;
                            }
                        }
                    }
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.AfterSaleUploadLogisticsInfo, express ? '修改物流单号' : '上传寄回凭证', 'blue_border')}
                        </View>
                    );
                }
            }

            if (status == 5 && afterSale && (afterSale.status == 1 || afterSale.status == 2 || afterSale.status == 3 || afterSale.status == 4)) {
                var isMineApplyAfterSale = OrderLogic.IsMineAfterSaleApply(this.state.data, this.merchantCode, 'merchant');
                if (isMineApplyAfterSale) {
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.btnCencalAfterSale, '取消申请', 'gray')}
                        </View>
                    );
                }
            }

            if (afterSale && (afterSale.status >= 2 && afterSale.status <= 4) && afterSale.typeCode == 'return_order' && isChannel) {
                //检测物流信息
                var express = false;
                if (afterSale && afterSale.replys) {
                    for (var i = 0; i < afterSale.replys.length; i++) {
                        var item = afterSale.replys[i];
                        //判断是否已经开始物流流程
                        if (item.typeCode == "upload_return_info" && item.content) {
                            express = true;
                            break;
                        }
                    }
                }
                if (express) {
                    buttonArr.push(
                        <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                            {this.getBottomButtom(this.btnStoreReceive, "确认收到退货", 'blue_border')}
                        </View>
                    );
                }
            }
        }

        //联系买家，代理按钮显示, 放到弹框中联系
        if (status == 1 || status == 2 || status == 3 || status == 4 || status == 5) {
            //如果 有联系厂家或者联系代理则折叠进更多按钮去
            var bShowMoreBtn = false;
            if ((isMessegeChannel || isMessegeOnshelf) && buttonArr.length >= 2) {
                bShowMoreBtn = true;
                buttonArr.push(
                    <TouchableOpacity onPress={press.onPress(this.btnBottomMore)} key={buttonArr.length} style={{ paddingHorizontal: Display.w1(12), paddingVertical: Display.w1(4) }}>
                        <TextView style={{ fontSize: 14, color: '#37424D' }}>更多</TextView>
                    </TouchableOpacity>
                );
            }
            //都能联系买家
            if (!bShowMoreBtn) {
                buttonArr.push(
                    <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                        {this.getBottomButtom(this.sendMessegeUser, '联系买家', 'gray')}
                    </View>
                );
            }
            if (isMessegeChannel && !bShowMoreBtn) {
                buttonArr.push(
                    <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                        {this.getBottomButtom(this.sendMessegeStore, '联系厂家', 'gray')}
                    </View>
                );
            }
            if (isMessegeOnshelf && !bShowMoreBtn) {
                buttonArr.push(
                    <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                        {this.getBottomButtom(this.sendMessegeOnself, '联系代理', 'gray')}
                    </View>
                );
            }
        }

        //删除按钮显示 已完成，已取消（售后完成）
        if (status == 3 || status == 4) {
            buttonArr.push(
                <View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
                    {this.getBottomButtom(this.hideOrder, '删除订单', 'gray')}
                </View>
            );
        }

        return (
            <View onLayout={this.onBottomBarLayout}>
                <View style={{ width: '100%', height: 1, backgroundColor: '#EEEEEE' }} />
                <View style={[styles.line, styles.middle, styles.right, { height: Display.w1(48), paddingHorizontal: Display.w1(16) }]}>
                    {buttonArr}
                </View>
            </View>
        )
    }

    //同意退款申请跳转
    agreeSale = () => {
        if (this.state.data) {
            if (this.state.data.items[0].afterSale && this.state.data.items[0].afterSale.typeCode == 'return_order') {
                this.openView("MerchantReturnLogisticsAgree", { data: this.state.data });
            } else if (this.state.data.items[0].afterSale && this.state.data.items[0].afterSale.typeCode == 'refund_order') {
                util.AlertDialog('提示', '确认是否同意退款申请（仅退款）', this.submitAgreeAfterSale);
            }
        } else {
            Toast.show('获取订单详情失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    submitAgreeAfterSale = () => {
        var params = {};
        params.afterSaleCode = this.state.data.items[0].afterSale.code;
        params.typeCode = "store_agree";
        params.userCode = api.d.user.code;
        var content = {};
        params.content = JSON.stringify(content);
        this.setState({ status: "loading" });
        api.after_sale_reply(params, this.trackingSuccess, this.trackingError);
    }
    trackingSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        DeviceEventEmitter.emit("taskMerchantManage");
        Toast.show('提交成功', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM });
        this.exitView();
    }
    trackingError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show('提交失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    btnRefusedSale = () => {
        if (this.state.data && this.state.data.items[0].afterSale) {
            if (this.state.data.items[0].afterSale.typeCode == 'return_order') {
                util.AlertDialog('提示', '确认是否拒绝退货退款申请', this.refusedSale);
            } else if (this.state.data.items[0].afterSale.typeCode == 'refund_order') {
                util.AlertDialog('提示', '确认是否拒绝退款申请（仅退款）', this.refusedSale);
            }
        }
    }

    //拒绝退款申请跳转
    refusedSale = () => {
        //直接提交
        if (this.state.data && this.state.data.items[0].afterSale) {
            var params = {};
            params.afterSaleCode = this.state.data.items[0].afterSale.code;
            params.typeCode = "store_refuse";
            params.userCode = api.d.user.code;
            // var content = {};
            // content.reason = this.state.title;
            // content.content = this.state.memo;
            // params.url = JSON.stringify(this.state.url);
            // params.content = JSON.stringify(content);
            this.setState({ status: "loading" });
            api.after_sale_reply(params, this.refusedSaleSuccess, this.refusedSaleError);
        }
    }

    refusedSaleSuccess = (status, resultCode, message, data) => {
        this.setState({ status: "content", check: true });
        DeviceEventEmitter.emit("taskMerchantManage");
        Toast.show('提交成功', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM });
    }
    refusedSaleError = (status, resultCode, message, data) => {
        this.setState({ status: "content" });
        Toast.show('提交失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    ///地图处理
    //检测手机上安装了哪些地图
    textMapInstalled = () => {
        if (this.state.data && this.state.data.store) {
            MerchantUtilMap.findEvents(this.state.data.store.lng + "", this.state.data.store.lat + "",
                this.state.data.store.addr, (events) => {
                    var array = [];
                    events.map(
                        (index, item) => {
                            array.push(index.title);
                        }
                    )
                    this.setState({ mapArray: events, mapTitle: array });
                })
        }

    }
    showMap = (parmas) => {
        if (this.state.data && this.state.data.address && this.state.data.lng && this.state.data.lat) {
            this.openView('LocationFullScreen', { location: { lng: parmas.lng, lat: parmas.lat, addr: parmas.addr, name: this.state.title ? this.state.title : "到店导航" } });
        }
    }
    showMapOff = () => {
        this.setState({ showMapSelect: false });
    }

    //拉起第三方地图
    showMapLineOff = (line) => {
        if (line >= 0 && this.state.data && this.state.data.store) {
            MerchantUtilMap.addEvent(this.state.mapArray[line].title, this.state.mapArray[line].url
                , this.state.data.store.lng + "", this.state.data.store.lat + "", this.state.data.store.addr);
        }
        this.setState({ showMapSelect: false });
    }

    showCopyPathLineOff = (line) => {
        if (line < 0) {
            this.setState({ showCopyPathwayLine: false, copyPathwayStrArr: [] });
        } else {
            if (this.state.copyPathwayStrArr && this.state.copyPathwayStrArr[line]) {
                var str = this.state.copyPathwayStrArr[line];
                this.copyStr(str);
            }
            this.setState({ showCopyPathwayLine: false, copyPathwayStrArr: [] });
        }
    }

    isToShop = () => {
        if (!this.state.data) return false
        return (this.state.data.addressType == 'merchant' || this.state.data.toShop)
    }

    renderVirtualOrderView = () => {
        var submitView = this.orderSubmit();

        //用户信息
        var bShowUserInfo = false;
        if (this.state.data) {
            bShowUserInfo = true;
        }

        return (
            <View style={[styles.container,]}>
                <ScrollView style={[styles.container, { backgroundColor: "#f6f6f6" }]}>
                    {/*状态栏*/}
                    <OrderStatusView data={this.state.data} orderRoleType={'merchant'} merchantCode={this.merchantCode} />
                    <View style={{ marginTop: -Display.w1(16), marginLeft: Display.w1(16) }}>
                        {
                            bShowUserInfo ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderUserInfoView data={this.state.data} />
                                </View>
                                : null
                        }
                        {
                            this.state.data && this.state.data.items[0].typeCode == "virtual" ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderVirtualJuanView data={this.state.data} orderRoleType={'merchant'} merchantCode={this.merchantCode} />
                                </View>
                                : null
                        }
                        <View style={{ marginBottom: Display.w1(12) }}>
                            <OrderAddressView data={this.state.data} title={this.state.title} orderRoleType={'merchant'} />
                        </View>

                        {
                            this.state.data && this.state.data.onshelfStoreCode !== this.state.data.storeCode ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderChannelAddrView data={this.state.data} merchantCode={this.merchantCode} />
                                </View>
                                : null
                        }
                        {
                            this.state.data && this.state.data.items[0].afterSale &&
                                (this.state.data.items[0].afterSale.status == 1 || this.state.data.items[0].afterSale.status == 2 || this.state.data.items[0].afterSale.status == 3 || this.state.data.items[0].afterSale.status == 4 || this.state.data.items[0].afterSale.status == 5) ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderAfterSaleInfoView data={this.state.data} orderRoleType={'merchant'} merchantCode={this.merchantCode} />
                                </View>
                                : null
                        }
                        <View style={{ marginBottom: Display.w1(12) }}>
                            <OrderPdView data={this.state.data} title={this.state.title} orderRoleType={'merchant'} />
                        </View>
                        {
                            this.state.data && this.state.data.customerOrderMemo && this.state.data.customerOrderMemo.length > 0 ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderWordsView data={this.state.data} />
                                </View> : null
                        }
                        <View style={{ marginBottom: Display.w1(12) }}>
                            <OrderView data={this.state.data} />
                        </View>
                    </View>
                </ScrollView>
                {submitView}
                {
                    this.state.bShowExpressVirInput ?
                        <TouchableOpacity style={[styles.centerView, styles.absolute, { width: '100%', height: '100%', top: 0, backgroundColor: '#00000030' }]}
                            onPress={press.onPress(() => {
                                this.setState({ bShowExpressVirInput: false, logisticsNumVirtual: '' });
                            })}
                        >
                            <TextInput
                                onChangeText={
                                    (content) => {
                                        this.setState({ logisticsNumVirtual: content });
                                    }}
                                keyboardType="numeric"
                                autoFocus={true}
                                placeholder={"请输入串码"}
                                underlineColor="transparent"
                                value={this.state.logisticsNumVirtual}
                                style={{ width: Display.w1(345), height: Display.w1(44), backgroundColor: "#ffffff", borderRadius: 3 }} />
                            <TouchableOpacity onPress={press.onPress(this.submitExpressVirtual)} style={[styles.center, styles.middle, { width: Display.w1(345), height: Display.w1(44), marginTop: Display.w1(20), borderRadius: 3, backgroundColor: global_mainColor.mainColor }]}>
                                {
                                    <TextView style={{ fontSize: 16, color: '#fff' }}>{'确定'}</TextView>
                                }
                            </TouchableOpacity>
                        </TouchableOpacity>
                        :
                        null
                }
                {
                    this.state.showMapSelect ?
                        <PopupWindow visible={this.state.showMapSelect} onClose={this.showMapOff} backgroundColor="#40404030">
                            <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <DropDownMenu callback={this.showMapLineOff} mText={this.state.mapTitle} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :
                        null
                }

                <PopupTips ref={(ref) => { this.tipRef = ref; }} />
            </View>
        )
    }

    renderEntityOrderView = () => {
        var submitView = this.orderSubmit();

        var bShowExpress = false;
        if (this.state.data && this.state.data.items[0].typeCode == "logistics" && this.state.data.addressType == "user") {
            bShowExpress = true;
        } else if (this.state.data && this.state.data.items[0].typeCode == "logistics" && this.state.data.addressType == "merchant" && this.state.data.onshelfStoreCode !== this.state.data.storeCode) {
            // 非自卖显示
            bShowExpress = true;
        } 
        
        if (this.state.data.toShop) {
            bShowExpress = false
        }


        //显示售后物流信息
        var bShowAfterSaleExpress = false;
        if (this.state.data && this.state.data.items[0].productTypeCode == "logistics" && this.state.data.status == 5) {
            if (this.state.data.items[0].afterSale && this.state.data.items[0].afterSale.replys) {
                for (var i = 0; i < this.state.data.items[0].afterSale.replys.length; i++) {
                    var item = this.state.data.items[0].afterSale.replys[i];
                    if (item.typeCode == "store_agree") {
                        bShowAfterSaleExpress = true;
                        break;
                    }
                }
            }
        }

        //用户信息
        var bShowUserInfo = false;

        // 到店并且不是待付款状态
        if (this.state.data && this.state.data.addressType == "merchant") {
            bShowUserInfo = true;
        }

        let allData = this.state.data
        let user = this.state.data.user

        let LinkMan = {
            merchantName: user && user.nickname,
            phone: user && user.phone,
        }

        if (this.state.data.addressType === 'merchant' && this.state.data.items[0].typeCode === 'logistics') {
            LinkMan = {
                merchantName: allData.linkman,
                phone: allData.phone,
            }
        }

        return (
            <View style={[styles.container,]}>
                <ScrollView style={[styles.container, { backgroundColor: "#f6f6f6" }]}>
                    {/*状态栏*/}
                    <OrderStatusView data={this.state.data} orderRoleType={'merchant'} merchantCode={this.merchantCode} />
                    <View style={{ marginTop: -Display.w1(16), marginLeft: Display.w1(16) }}>
                        {
                            bShowUserInfo ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderUserInfoView data={this.state.data} />
                                </View>
                                : null
                        }
                        {/*物流地址或到店地址*/}
                        <View style={{ marginBottom: Display.w1(12) }}>
                            <OrderAddressView data={this.state.data} title={this.state.title} orderRoleType={'merchant'} />
                        </View>
                        {
                            this.state.data.addressType === 'merchant' ? <View style={{ marginBottom: Display.w1(12) }}>
                                <OrderLinkMam {...LinkMan} />
                            </View> : null
                        }


                        {
                            bShowExpress && !bShowAfterSaleExpress ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderExpressView data={this.state.data} expressDetail={this.state.expressDetail} />
                                </View>
                                : null
                        }
                        {
                            bShowAfterSaleExpress ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderAfterSaleExpressView data={this.state.data.items[0]} />
                                </View>
                                : null
                        }
                        {
                            this.state.data && this.state.data.items[0].afterSale &&
                                (this.state.data.items[0].afterSale.status == 1 || this.state.data.items[0].afterSale.status == 2 || this.state.data.items[0].afterSale.status == 3 || this.state.data.items[0].afterSale.status == 4 || this.state.data.items[0].afterSale.status == 5) ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderAfterSaleInfoView data={this.state.data} orderRoleType={'merchant'} merchantCode={this.merchantCode} />
                                </View>
                                : null
                        }
                        {
                            this.state.data && this.state.data.onshelfStoreCode !== this.state.data.storeCode ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderChannelAddrView data={this.state.data} merchantCode={this.merchantCode} />
                                </View>
                                : null
                        }
                        <View style={{ marginBottom: Display.w1(12) }}>
                            <OrderPdView data={this.state.data} title={this.state.title} orderRoleType={'merchant'} />
                        </View>
                        {
                            this.state.data && this.state.data.customerOrderMemo && this.state.data.customerOrderMemo.length > 0 ?
                                <View style={{ marginBottom: Display.w1(12) }}>
                                    <OrderWordsView data={this.state.data} />
                                </View> : null
                        }
                        <View style={{ marginBottom: Display.w1(12) }}>
                            <OrderView data={this.state.data} />
                        </View>
                    </View>
                </ScrollView>
                {submitView}
                {
                    this.state.showQrcode ?
                        <PopupWindow visible={this.state.showQrcode} onClose={this.closeCode}>
                            <TouchableOpacity activeOpacity={1} style={[styles.center, styles.middle, styles.padding16, { backgroundColor: "#ffffff", borderRadius: 8 }]}>
                                <View style={[{ backgroundColor: "#ffffff" }]}>
                                    <View style={[styles.padding8, styles.center, styles.middle]}>
                                        <TextView style={[{ color: "#323232", fontSize: 18 }]}>核销码</TextView>
                                    </View>
                                    <View style={[styles.paddingTop8, styles.paddingBottom8, styles.paddingRight16, styles.paddingLeft16]}>
                                        <QRCode
                                            value={this.state.data ? JSON.stringify(this.state.data.code) : "00"}
                                            size={constant.WINDOW.width * 0.5}
                                            color="#000000"
                                            backgroundColor="#ffffff"
                                            ecl='H'
                                        >
                                        </QRCode>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        </PopupWindow>
                        :
                        null
                }
                {
                    this.state.showMapSelect ?
                        <PopupWindow visible={this.state.showMapSelect} onClose={this.showMapOff} backgroundColor="#40404030">
                            <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <DropDownMenu callback={this.showMapLineOff} mText={this.state.mapTitle} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :
                        null
                }
                <PopupTips ref={(ref) => { this.tipRef = ref; }} />
            </View>
        )
    }

    renderContentView = () => {
        if (this.state.data && util.getTypeCodeType(this.state.data.items[0].typeCode) == 'EntityProduct') {
            return this.renderEntityOrderView();

        } else if (this.state.data && util.getTypeCodeType(this.state.data.items[0].typeCode) == 'VirtualProduct') {
            return this.renderVirtualOrderView();
        }

        if (!this.state.data && this.state.status == 'content') {
            return (
                <TouchableOpacity style={[styles.middle, styles.center, { height: '100%', width: '100%', backgroundColor: "#f6f6f6" }]} onPress={press.onPress(this.load)}>
                    <Image source={require("../img/empty/merchantNomalEmpty.png")} style={{ width: Display.w1(120), height: Display.w1(120) }}></Image>
                    <View style={[{ margin: Display.w1(16) }]}>
                        <TextView style={[styles.fontNomal14]}>未获取到订单数据，点击重新获取</TextView>
                    </View>
                </TouchableOpacity>
            )
        }

        return (
            <View style={{ flex: 1, backgroundColor: "#f6f6f6" }} />
        )
    }

    render() {
        var rightView = <TouchableOpacity style={{ marginRight: Display.w1(16) }} onPress={press.onPress(util.getCustomerMessage)}>
            <Image source={require('../img/workbench/icon_service_24px.png')} style={{ width: Display.w1(24), height: Display.w1(24) }} />
        </TouchableOpacity>
        var iphoneBottomHeight = util.iphoneBottomHeight();

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"订单详情"} rightView={rightView} />
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
                <View style={{ height: iphoneBottomHeight, backgroundColor: '#f6f6f6' }} />
                <OrderBottomMorePop data={this.state.data} orderRoleType={'merchant'} merchantCode={this.merchantCode} bottomHeight={this.state.bottomBarHeight}
                    sendMessegeUser={this.sendMessegeUser} sendMessegeStore={this.sendMessegeStore} sendMessegeOnself={this.sendMessegeOnself}
                    ref={(ref) => {
                        if (ref) {
                            this.bottomPopRef = ref
                        }
                    }}
                />
            </View>
        );
    }
}
export default MerchantOrderDetail;
