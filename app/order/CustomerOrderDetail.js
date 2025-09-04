import NavView from "../core/NavView";
import React from 'react';
import { Image, TouchableOpacity, View, Clipboard, DeviceEventEmitter } from "react-native";
import styles from "../core/styles";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview/index";
import ScrollView from "../component/scrollview/index";
import * as Display from "../core/Display";
import TextView from "../component/TextView";
import api from "../core/api";
import * as press from "../core/press";
import constant from "../core/constant";
import util from "../core/util";
import Toast from "react-native-root-toast";
import MerchantUtilMap from "../MerchantUtilMap";
import OrderExpressView from "./tool/OrderExpressView";
import OrderAddressView from "./tool/OrderAddressView";
import OrderStatusView from "./tool/OrderStatusView";
import OrderWordsView from "./tool/OrderWordsView";
import OrderJuanView from "./tool/OrderJuanView";
import OrderView from "./tool/OrderView";
import OrderPdView from "./tool/OrderPdView";
import PopupWindow from "../component/PopupWindow";
import OrderUserInfoView from "./tool/OrderUserInfoView";
import OrderVirtualJuanView from "./tool/OrderVirtualJuanView";
import OrderLogic from "./tool/OrderLogic";
import OrderAfterSaleInfoView from "./tool/OrderAfterSaleInfoView";
import OrderAfterSaleExpressView from "./tool/OrderAfterSaleExpressView";
import OrderLinkMam from '../pages/OrderManage/components/orderLinkMan'
import DueTime from '../pages/OrderManage/components/dueTime'

import { getUserOrderDetail, cancelBatchOrder } from '../pages/OrderManage/apis'
import { QRCodeView } from '../pages/OrderManage/pages/list/renders/QRCode'

// 用户订单详情(实体)
class CustomerOrderDetail extends NavView {

	constructor(props) {
		super(props);

		this.orderCode = null;
		let pageKey = null
		if (this.props.navigation.state.params && this.props.navigation.state.params.orderCode) {
			this.orderCode = this.props.navigation.state.params.orderCode;
			pageKey = this.props.navigation.state.params.pageKey
		}
		this.goBackKey = null;
		if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
			this.goBackKey = this.props.navigation.state.params.go_back_key;
		}
		const isMergeOrder = pageKey === '售后' ? 0 : 1
		this.state = {
			status: "content",
			data: null,
			showQrCode: false,
			showMapSelect: false,
			mapArray: [],
			mapTitle: [],
			expressDetail: null,
			title: '',
			description: '',
			titleBarHeight: 0, // 标题栏高度
			listenParams: null, // 提交发起售后返回得到的参数
			isMergeOrder
		};
	}

	componentDidMount() {
		// 收到监听
		this.taskReload = DeviceEventEmitter.addListener('taskMerchantManage', this.taskReloadEvent);
		this.load();

		// 标记已读不再提示
		if (api.d.merchantOrderNotice) {
			for (var orderCode in api.d.merchantOrderNotice) {
				if (orderCode == this.orderCode) {
					delete api.d.merchantOrderNotice[orderCode];
					api.save("merchantOrderNotice", api.d.merchantOrderNotice, () => {
					});
					break;
				}
			}
		}
		this.canTouch = true;
	}

	componentWillUnmount() {
		// 移除监听
		if (this.goBackKey) {
			this.props.navigation.goBack(this.goBackKey);
		}
		this.taskReload.remove()
	}

	taskReloadEvent = (listenParams) => {
		this.setState({
			listenParams: listenParams
		}, () => {
			this.load();
		})

	}

	load = () => {
		if (this.orderCode) {
			this.setState({ status: "loading" })
			const code = (this.state.listenParams && this.state.listenParams.orderCode) || this.orderCode
			getUserOrderDetail({
				orderCodes: code,
				mergeOrder: this.state.isMergeOrder
			}, this.loadOrderSuccess, this.loadOrderError)
			// api.customer_order_info(this.orderCode, this.loadOrderSuccess, this.loadOrderError)
		}
	}

	loadOrderSuccess = (status, resultCode, message, data) => {
		//console.log('订单详情：', JSON.stringify(data))
		if (data) {
			var title = ''
			var description = ''
			if (data.variables) {
				for (var i = 0; i < data.variables.length; i++) {
					if (data.variables[i].keyName == 'event_title') {
						title = data.variables[i].value
					} else if (data.variables[i].keyName == 'event_description') {
						description = data.variables[i].value
					}
				}
			}
			this.setState({ data: data, status: "content", title: title, description: description })
			this.textMapInstalled()
			//获取物流信息
			let variables = data ? data.variables : []
			for (var i = 0; i < variables.length; i++) {
				var item = variables[i];
				if (item.keyName == "tracking_number") {
					this.loadExpress(item.value);
					break;
				}
			}

		} else {
			this.setState({ status: "content" });
		}
	}

	loadOrderError = (status, resultCode, message, data) => {
		this.setState({ status: "content" });
	}

	copy = () => {
		if (this.state.data && this.state.data.code) {
			Clipboard.setString(this.state.data.code);
			Toast.show('已复制', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
		}
	}

	btnShowCode = () => {
		this.setState({ showQrCode: true });
	}

	closeCode = () => {
		this.setState({ showQrCode: false });
	}

	openExpress = (expressCode) => {
		// this.openView("ExpressDetail",{expressCode:expressCode});
		if (expressCode) {
			this.openView("ExpressDetail", { expressCode: expressCode });
		} else {
			Toast.show('卖家未发货，暂无物流信息', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
		}
	}

	///获取物流信息
	loadExpress = (code) => {
		if (code) {
			api.tracking_search(code, this.loadExpressSuccess, this.loadExpressError)
		}
	}

	loadExpressSuccess = (status, resultCode, message, data) => {
		console.log('2222', data)
		if (data) {
			this.setState({ expressDetail: data });
		}
	}

	loadExpressError = (status, resultCode, message, data) => {
	}

	onLayoutTitleBar = (e) => {
		let { x, y, width, height } = e.nativeEvent.layout;
		if (this.state.titleBarHeight == 0) {
			this.setState({ titleBarHeight: height });
		}
	}

	cancelTask = (data) => {
		if (data) {
			util.AlertDialog("提示", "是否取消该订单？", this.cancelComfirm)
		}
	}

	cancelComfirm = () => {
		const params = {
			orderCodes: this.packageParams()
		}
		if (this.state.data) {
			this.setState({ status: "loading" });
			cancelBatchOrder(params, this.cancelSuccess, this.cancelError)
			// api.customer_order_cancel(this.state.data.code, this.cancelSuccess, this.cancelError)
		}

	}
	cancelSuccess = (status, resultCode, message, data) => {
		Toast.show('取消成功！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
		DeviceEventEmitter.emit("taskMerchantManage");
		this.exitView()
		this.setState({ status: "content" });
	}

	cancelError = (status, resultCode, message, data) => {
		this.setState({ status: "content" });
		if (resultCode == 'status_error') {
			Toast.show('取消失败，订单状态已改变', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
		} else {
			Toast.show('取消失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
		}
	}

	submit = () => {
		let tempData = []
		tempData.push(this.state.data)
		if (this.state.data) {
			if (this.goBackKey) {
				this.openView("WalletPaymentOfOrders", { oderData: tempData, go_back_key: this.goBackKey });
			} else {
				this.openView("WalletPaymentOfOrders", {
					oderData: tempData,
					go_back_key: this.props.navigation.state.key
				});
			}
		}
	}

	hideOrder = () => {
		util.AlertDialog('提示', '是否确认删除订单', this.hideTask)
	}

	hideTask = () => {
		if (this.state.data) {
			api.customer_order_hide(this.state.data.code, this.hideOrderSuccess, this.hideOrderError)
		}
	}

	hideOrderSuccess = (status, resultCode, message, data) => {
		Toast.show('删除成功！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
		DeviceEventEmitter.emit("taskMerchantManage")
		this.exitView()
	}

	hideOrderError = (status, resultCode, message, data) => {
		Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
	}

	resetMessege = () => {
		this.canTouch = true
	}

	///提交确认收货
	takeComfirmExpress = () => {
		util.AlertDialog("提示", "确认收货后将会自动完成订单。", this.takeComfirm)
	}

	takeAfterService = (goodItem) => {
		if (goodItem) {
			if (goodItem.afterSale && goodItem.afterSale.status == 5) {
				return
			} else {
				if (this.state.data.returnAble == 0) {
					Toast.show('该商品不支持发起售后', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
					return
				}
				let afterSaleType = OrderLogic.getAfterSaleType(goodItem, this.state.data)
				if (afterSaleType == 'refund_order' || this.state.data.toShop) {
					this.openView('ProductAfterServiceReturn', {
						data: goodItem,
						typeCode: 'refund_order',
						orderData: this.state.data
					})
				} else if (afterSaleType == 'return_order') {
					this.openView('ProductAfterService', { data: goodItem, orderData: this.state.data })
				}
			}
		}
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

	btnCencalAfterSale = (e) => {
		util.AlertDialog("取消申请", "是否取消申请", () => {
			if (e && e.afterSale) {
				this.setState({ status: "loading" })
				let params = {
					afterSaleCode: e.afterSale.code
				}
				api.customer_order_cancel_complain(params, this.cencalOrderSuccess, this.cencalOrderError)
				// const params = {
				//     orderCodes: this.packageParams(e)
				// }
				// cancelBatchOrder(params, this.cencalOrderSuccess, this.cencalOrderError)
			}
		})
	}

	sendMessegeMerchant = () => {
		if (this.state.data && this.state.data.onshelfStore) {
			this.canTouch = false
			util.sendMessege(this.state.data.onshelfStore.userId, () => {
				this.canTouch = true
			})
		}
	}

	cencalOrderSuccess = (status, resultCode, message, data) => {
		this.setState({ status: "content" })
		DeviceEventEmitter.emit('taskMerchantManage')
		Toast.show('取消申请成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
	}

	cencalOrderError = (status, resultCode, message, data) => {
		this.setState({ status: "content" })
		Toast.show(`取消申请失败, ${message}`, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
	}

	AfterSaleUploadLogisticsInfo = () => {
		this.openView('UploadLogisticsInfo', { data: this.state.data })
	}

	getBottomButtom = (onPressFun, text, type) => {
		if (type == 'gray') {
			return (
				<TouchableOpacity onPress={press.onPress(onPressFun, this.state.data)} activeOpacity={0.9}
					style={[styles.centerView, {
						padding: Display.w1(4),
						minWidth: Display.w1(80),
						height: Display.w1(28),
						borderWidth: 1,
						borderColor: '#808080',
						borderRadius: Display.w1(28)
					}]}>
					<TextView style={{ fontSize: 12, color: '#808080' }}>{text}</TextView>
				</TouchableOpacity>
			)
		}
		if (type == 'blue') {
			return (
				<TouchableOpacity onPress={press.onPress(onPressFun, this.state.data)} activeOpacity={0.9}
					style={[styles.centerView, {
						padding: Display.w1(4),
						minWidth: Display.w1(80),
						height: Display.w1(28),
						backgroundColor: global_mainColor.mainColor,
						borderRadius: Display.w1(28)
					}]}>
					<TextView style={{ fontSize: 12, color: '#fff' }}>{text}</TextView>
				</TouchableOpacity>
			);
		}
		if (type == 'blue_border') {
			return (
				<TouchableOpacity onPress={press.onPress(onPressFun, this.state.data)} activeOpacity={0.9}
					style={[styles.centerView, {
						padding: Display.w1(4),
						minWidth: Display.w1(80),
						height: Display.w1(28),
						borderWidth: 1,
						borderColor: global_mainColor.mainColor,
						borderRadius: Display.w1(28)
					}]}>
					<TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>{text}</TextView>
				</TouchableOpacity>
			);
		}
	}

	// status=2,已付款 button view
	getPayStatusButtonArr = (buttonArr) => {
		const orderData = this.state.data
		const goodItemData = this.state.data.items[0]
		const goodType = util.getTypeCodeType(goodItemData.typeCode)
		if (goodType == "EntityProduct") {
			//判断是否显示扫描核销
			var bShowCheckJuan = false;
			//渠道商设置到店商品， 用户到渠道商扫码核销
			if (goodItemData.typeCode == "service") {
				bShowCheckJuan = true;
			}
			//渠道商设置物流，代理商设置到店， 用户到代理商扫码核销
			if (goodItemData.typeCode == "logistics" && orderData.addressType == 'merchant') {
				bShowCheckJuan = true;
			}

			if (goodItemData.returnAble == 0) {
				buttonArr.push(<TextView style={{ fontSize: 11, color: '#37424D' }}
					key={buttonArr.length}>该商品不支持发起售后</TextView>)
				buttonArr.push(<View style={{ flex: 1 }} key={buttonArr.length} />)
			}

			// 到店的扫码核销操作
			if (bShowCheckJuan) {
				// 到渠道商（包含自卖）
				if (goodItemData.typeCode == "service" || (goodItemData.typeCode == "logistics" && orderData.onshelfStoreCode == orderData.storeCode)) {
					buttonArr.push(
						<View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
							{this.getBottomButtom(this.btnShowCode, '出示券码', 'blue_border')}
						</View>
					)
				} else {
					// 到代理商
					if (orderData.isSigned !== 0) {
						buttonArr.push(
							<View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
								{this.getBottomButtom(this.btnShowCode, '出示券码', 'blue_border')}
							</View>
						);
					}
				}
			}
			// 寄到用户物流
			if (goodItemData.typeCode == "logistics" && orderData.addressType == 'user') {
				// 是否发货
				let express = orderData.trackingNumberExist
				if (express) {
					buttonArr.push(
						<View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
							{this.getBottomButtom(this.takeComfirmExpress, '确认收货', 'blue_border')}
						</View>
					)
				}
			}
		} else if (goodType == "VirtualProduct") {
			//违约金
			if (goodType == "deposit") {
				if (goodItemData == 1 && goodItemData.damagePrice) {
					let damagePrice = 0;
					damagePrice = util.fen2yuan(goodItemData.damagePrice);
					buttonArr.push(<TextView style={{ fontSize: 11, color: '#37424D' }}
						key={buttonArr.length}>退款将被扣除违约金¥{damagePrice}</TextView>)
					buttonArr.push(<View style={{ flex: 1 }} key={buttonArr.length} />)
				}
			}
		}
	}

	orderSubmit = () => {
		if (!this.state.data) {
			return null
		}
		const orderData = this.state.data
		const status = orderData.status
		let buttonArr = []
		// 待支付
		if (status == 1) {
			buttonArr.push(
				<View key={buttonArr.length}>
					{this.getBottomButtom(this.submit, '立即支付', 'blue')}
				</View>
			)
			buttonArr.push(
				<View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
					{this.getBottomButtom(this.cancelTask, '取消订单', 'gray')}
				</View>
			)
		}

		if (status == 2) {
			this.getPayStatusButtonArr(buttonArr)
		}

		// 删除按钮显示 已完成，已取消（售后完成）
		if (status == 3 || status == 4) {
			buttonArr.push(
				<View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
					{this.getBottomButtom(this.hideOrder, '删除订单', 'gray')}
				</View>
			);
		}
		// 联系买家，代理按钮显示
		if (status == 1 || status == 2 || status == 3 || status == 4 || status == 5) {
			buttonArr.push(
				<View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
					{this.getBottomButtom(this.sendMessegeMerchant, '联系卖家', 'gray')}
				</View>
			)
		}
		var bMineUploadLogistics = OrderLogic.IsMineUploadLogisticsAfterSale(this.state.data, null, 'customer');
		// 售后按钮
		let afterSale = this.state.data.items[0].afterSale;
		if (status == 5 && afterSale && (afterSale.status == 2 || afterSale.status == 4) && afterSale.typeCode == 'return_order' && bMineUploadLogistics) {
			//检测物流信息
			var express = false;
			if (afterSale && afterSale.replys) {
				for (var i = 0; i < afterSale.replys.length; i++) {
					var item = afterSale.replys[i];
					// 判断是否已经开始物流流程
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

		return (
			<View>
				<View style={{ width: '100%', height: 1, backgroundColor: '#EEEEEE' }} />
				<View style={[styles.line, styles.middle, styles.right, {
					height: Display.w1(48),
					paddingHorizontal: Display.w1(16)
				}]}>
					{buttonArr}
				</View>
			</View>
		)
	}

	// 子订单是否在售后中
	isTakeAfterService = ({ buttonArr, status, afterSale }) => {
		if (status == 2) {
			//是否还在售后状态中
			var bIsAfterSaleState = false;
			if (afterSale && (afterSale.status == 1 || afterSale.status == 2 || afterSale.status == 4 || afterSale.status == 5)) {
				bIsAfterSaleState = true;
			}

			if (this.state.data.items[0].returnAble == 1 && !bIsAfterSaleState) {
				var isMineApplyAfterSale = OrderLogic.IsMineAfterSaleApply(this.state.data, null, 'customer');
				if (isMineApplyAfterSale) {
					buttonArr.push(
						<View key={buttonArr.length} style={{ marginLeft: Display.w1(16) }}>
							{this.getBottomButtom(this.takeAfterService, '发起售后', 'gray')}
						</View>
					)
				}
			}
		}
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
		if (parmas && parmas.addr && parmas.lng && parmas.lat) {
			this.openView('LocationFullScreen', {
				location: {
					lng: parmas.lng,
					lat: parmas.lat,
					addr: parmas.addr,
					name: this.state.title ? this.state.title : "到店导航"
				}
			});
		}
	}
	showMapOff = () => {
		this.setState({ showMapSelect: false });
	}

	// 拉起第三方地图
	showMapLineOff = (line) => {
		if (line >= 0 && this.state.data && this.state.data.store) {
			MerchantUtilMap.addEvent(this.state.mapArray[line].title, this.state.mapArray[line].url
				, this.state.data.store.lng + "", this.state.data.store.lat + "", this.state.data.store.addr)
		}
		this.setState({ showMapSelect: false })
	}
	afterHandle = (e, type) => {
		switch (type) {
			case '发起售后':
				this.takeAfterService(e)
				break
			case '取消申请':
				this.btnCencalAfterSale(e)
				break
			case '修改物流单号':
				this.AfterSaleUploadLogisticsInfo(e)
				break
			case '上传寄回凭证':
				this.AfterSaleUploadLogisticsInfo(e)
				break
		}
	}

	isToShop = () => {
		if (!this.state.data) return false
		return (this.state.data.addressType == 'merchant' || this.state.data.toShop)
	}

	isShowJuan = () => {
		if (!this.state.data) return false
		return (this.state.data.items[0].typeCode == "service" || this.state.data.items[0].typeCode == "logistics") && this.state.data.addressType == 'merchant'
	}

	isShowExpress = () => {
		if (!this.state.data) return false
		return this.state.data.items[0].productTypeCode == "logistics" && this.state.data.addressType == "user" && !this.isToShop()
	}

	isShowAfterSaleExpress = () => {
		let bShowAfterSaleExpress = false;
		if (this.state.data && this.state.data.items[0].productTypeCode == "logistics" && this.state.data.addressType == "user" && this.state.data.status == 5) {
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
		return bShowAfterSaleExpress 
	}

	getLinkMan = () => {
		const onshelfStore = this.state.data.onshelfStore
		const allData = this.state.data
		let LinkMan = {
			merchantName: onshelfStore && onshelfStore.name,
			phone: onshelfStore && onshelfStore.phone,
		}

		// 物流到店
		if (this.state.data.addressType === 'merchant' && this.state.data.items[0].typeCode === 'logistics') {
			LinkMan = {
				merchantName: allData.linkman,
				phone: allData.phone,
			}
		}
		return  LinkMan 
	}

	renderVirtualOrderView = () => {
		var submitView = this.orderSubmit()
		// 用户信息
		var bShowUserInfo = false;
		// 到店并且不是待付款状态
		if (this.state.data) {
			bShowUserInfo = true;
		}
		return (
			<View style={{ flex: 1 }}>
				<ScrollView style={{ flex: 1, backgroundColor: "#f6f6f6" }}>
					<OrderStatusView data={this.state.data} orderRoleType={'customer'} />
					<View style={{ marginTop: -Display.w1(16), marginLeft: Display.w1(16) }}>
						{
							bShowUserInfo ?
								<View style={{ marginBottom: Display.w1(12) }}>
									<OrderUserInfoView data={this.state.data} />
								</View>
								: null
						}
						{
							this.state.data.items[0].typeCode == "virtual" ?
								<View style={{ marginBottom: Display.w1(12) }}>
									<OrderVirtualJuanView data={this.state.data} orderRoleType={'customer'} />
								</View>
								: null
						}
						<View style={{ marginBottom: Display.w1(12) }}>
							<OrderAddressView data={this.state.data} title={this.state.title}
								orderRoleType={'customer'} />
						</View>
						{
							this.state.data && this.state.data.items[0].afterSale &&
								(this.state.data.items[0].afterSale.status == 1 || this.state.data.items[0].afterSale.status == 2 || this.state.data.items[0].afterSale.status == 3 || this.state.data.items[0].afterSale.status == 4 || this.state.data.items[0].afterSale.status == 5) ?
								<View style={{ marginBottom: Display.w1(12) }}>
									<OrderAfterSaleInfoView data={this.state.data} orderRoleType={'customer'} />
								</View>
								: null
						}
						<OrderPdView afterHandle={this.afterHandle} data={this.state.data} title={this.state.title}
							orderRoleType={'customer'} />
						<View style={{ height: Display.w1(12) }} />
						{
							this.state.data && this.state.data.customerOrderMemo && this.state.data.customerOrderMemo.length > 0 ?
								<View style={{ marginBottom: Display.w1(12) }}>
									<OrderWordsView data={this.state.data} />
								</View> : null
						}
						{/*{orderView}*/}
						<OrderView data={this.state.data} />
						<View style={{ height: Display.w1(12) }} />
					</View>
				</ScrollView>
				{submitView}
				{
					this.state.showMapSelect ?
						<PopupWindow visible={this.state.showMapSelect} onClose={this.showMapOff}
							backgroundColor="#40404030">
							<View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
								<DropDownMenu callback={this.showMapLineOff} mText={this.state.mapTitle} timeOut={300}>
								</DropDownMenu>
							</View>
						</PopupWindow>
						:
						null
				}
			</View>
		);
	}

	renderEntityOrderView = () => {
		const bShowJuan = this.isShowJuan();
		const bShowExpress = this.isShowExpress(); // 显示订单物流信息
		const bShowAfterSaleExpress = this.isShowAfterSaleExpress(); // 显示售后物流信息
		const bShowUserInfo = this.isToShop() && this.state.data.status > 1 // 到店并且不是待付款状态
		const LinkMan = this.getLinkMan()
		const productTypeCode = this.state.data.items[0].productTypeCode
		const dueTime = this.state.data.dueTime

		return (
			<View style={{ flex: 1 }}>
				<ScrollView style={{ flex: 1, backgroundColor: "#f6f6f6" }}>
					<OrderStatusView data={this.state.data} orderRoleType={'customer'} />
					<View style={{ marginTop: -Display.w1(16), marginLeft: Display.w1(16) }}>
						{
							bShowUserInfo ?
								<View style={{ marginBottom: Display.w1(12) }}>
									<OrderUserInfoView data={this.state.data} />
								</View>
								: null
						}
						{
							this.state.data && util.getTypeCodeType(productTypeCode) == 'EntityProduct' ?
								<React.Fragment>
									<View style={{ marginBottom: Display.w1(12) }}>
										<OrderAddressView data={this.state.data} title={this.state.title}
											orderRoleType={'customer'} />
									</View>
									{
										this.state.data && this.state.data.status == 2 && bShowJuan ?
											<View style={{ marginBottom: Display.w1(12) }}>
												<OrderJuanView onPress={this.btnShowCode} data={this.state.data} />
											</View>
											: null
									}
									{
										this.state.data.addressType === 'merchant' ?
											<View style={{ marginBottom: Display.w1(12) }}>
												<OrderLinkMam {...LinkMan} />
											</View> : null
									}
								</React.Fragment>
								: null
						}
						{
							this.state.data.addressType === 'logistics' && productTypeCode === 'service' && this.state.data.status === 2 ? (
								<View style={{ marginBottom: Display.w1(12) }}>
									<DueTime time={dueTime} />
								</View>
							) : null
						}

						{
							bShowExpress && !bShowAfterSaleExpress && this.state.expressDetail ?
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
									<OrderAfterSaleInfoView data={this.state.data} orderRoleType={'customer'} />
								</View>
								: null
						}
						<OrderPdView afterHandle={this.afterHandle} data={this.state.data} title={this.state.title}
							orderRoleType={'customer'} />
						<View style={{ height: Display.w1(12) }} />
						{
							this.state.data && this.state.data.customerOrderMemo && this.state.data.customerOrderMemo.length > 0 ?
								<View style={{ marginBottom: Display.w1(12) }}>
									<OrderWordsView data={this.state.data} />
								</View> : null
						}
						<OrderView data={this.state.data} />
						<View style={{ height: Display.w1(12) }} />
					</View>
				</ScrollView>
				{this.orderSubmit()}
				{this.popupWindowViewByPageKey()}
				{
					this.state.showMapSelect ?
						<PopupWindow visible={this.state.showMapSelect} onClose={this.showMapOff}
							backgroundColor="#40404030">
							<View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
								<DropDownMenu callback={this.showMapLineOff} mText={this.state.mapTitle} timeOut={300}>
								</DropDownMenu>
							</View>
						</PopupWindow>
						:
						null
				}
			</View>
		);
	}
	popupWindowViewByPageKey = () => {
		const { unUsedData, showQrCode, data } = this.state
		if (data) {
			let orders = this.packageParams()
			return <QRCodeView showQrCode={showQrCode} orders={orders} dataOrders={data.code}
				onClose={this.closeQrCode} />
		}
	}
	closeQrCode = () => {
		this.setState({ showQrCode: false })
	}
	packageParams = () => {
		const data = this.state.data
		let tempData = []
		data.items.length && data.items.map((item, index) => {
			tempData.push(item.code)
		})
		return tempData.join(',')
	}
	renderContentView = () => {
		if (this.state.data) {
			const goodType = this.state.data.items[0].typeCode
			if (this.state.data && util.getTypeCodeType(goodType) == 'EntityProduct') {
				return this.renderEntityOrderView();
			} else if (this.state.data && util.getTypeCodeType(goodType) == 'VirtualProduct') {
				return this.renderVirtualOrderView();
			}
		}
		if (!this.state.data && this.state.status === 'content') {
			return (
				<TouchableOpacity
					style={[styles.middle, styles.center, { height: '100%', width: '100%', backgroundColor: "#f6f6f6" }]}
					onPress={press.onPress(this.load)}>
					<Image source={require("../img/empty/merchantNomalEmpty.png")}
						style={{ width: Display.w1(120), height: Display.w1(120) }}></Image>
					<View style={[{ margin: Display.w1(16) }]}>
						<TextView style={[styles.fontNomal14]}>未获取到订单数据，点击重新获取</TextView>
					</View>
				</TouchableOpacity>
			)
		}
		return (
			<View style={{ flex: 1, backgroundColor: "#f5f5f4" }} />
		)
	}

	render() {
		let rightView = <TouchableOpacity style={{ marginRight: Display.w1(16) }}
			onPress={press.onPress(util.getCustomerMessage)}>
			<Image source={require('../img/workbench/icon_service_24px.png')}
				style={{ width: Display.w1(24), height: Display.w1(24) }} />
		</TouchableOpacity>
		let iphoneBottomHeight = util.iphoneBottomHeight()
		return (
			<View style={[styles.container]}>
				<TitleBar leftView={this.getBackView()} titleView={"订单详情"} rightView={rightView} />
				<MultiView status={this.state.status} renderContentView={this.renderContentView} />
				<View style={{ height: iphoneBottomHeight, backgroundColor: '#f6f6f6' }} />
			</View>
		)
	}
}

export default CustomerOrderDetail;
