'use strict'
import React from 'react'
import {
	View,
	TouchableOpacity,
	DeviceEventEmitter,
	Image,
} from 'react-native'
import Toast from "react-native-root-toast"
import styles from "../../core/styles"
import NavView from '../../core/NavView'
import press from "../../core/press"
import api from "../../core/api"
import util from "../../core/util"
import ScrollView from "../../component/scrollview"
import constant from "../../core/constant"
import Display from "../../core/Display"
import TextView from "../../component/TextView"
import Divider from "../../component/Divider"
import TitleBar from "../../component/TitleBar"
import ArrowRight from "../../component/ArrowRight"
import ArrowUp from "../../component/ArrowUp"
import ArrowDown from "../../component/ArrowDown"
import AutoExpandingInput from "../../component/AutoExpandingInput"
import TextInput from "../../component/textinput"
import MySwtich from "../../component/MySwtich"
import DatePicker from "../../component/DatePicker"
import PopupWindow from "../../component/PopupWindow"
import DropDownMenu from "../../component/DropDownMenu"
import MultiView from "../../component/multiview"
import ActivityNewMedia from "../../group/ActivityNewMedia"
import SelectMineReceiveAddressView from "../../group/SelectMineReceiveAddressView"
import IndustryConstant from "../../industry/IndustryConstant"
import standard from "../../core/UploadStandard"
import pageStyles from "./styles/activityAndProductNewStyles"
import service from '../MerchantManage/assets/api.js'
import { NoOrOff } from './components/NoOrOff'

import { ableFinitshTime } from './selfSell/core'
import ChangeAffidavitTimerComponent from "./components/changeAffidavitTImer";
import TextTip from './components/textTip'
import { has365 } from './assets/util'

class ActivityEdit extends NavView {

	constructor(props) {
		super(props)

		let routerParams = this.props.navigation.state.params
		this.data = null;
		let nowTime = new Date().getTime()
		let endTime = new Date(nowTime + 10 * 365 * 24 * 60 * 60 * 1000)

		// 全民赚佣-佣金金额
		let bonus = ''
		this.bIsSelf_Sell = false // 代理商是否是自己（自卖）
		// 物流模板code
		this.logistictempCode = null
		// 收货地址数据
		const { editeType = '自卖商品' } = this.props.navigation.state.params
		let initSwitchSalesReturn = true
		if (editeType !== '自卖商品') {
			initSwitchSalesReturn = this.data && this.data.product && this.data.product.returnAble !== undefined ? this.data.product.returnAble : 1
		}
		this.isBranchStore = api.d.user && (api.d.user.merchantType === 'branchStore')
		this.state = {
			editeType: editeType,
			sourceType: 'self_sell', // agent self_sell
			title: this.data && this.data.title ? this.data.title : '',
			description: this.data && this.data.description ? this.data.description : '',
			tagName: this.data && this.data.tagName ? this.data.tagName : '',
			tagCode: this.data && this.data.tagCode ? this.data.tagCode : '',
			pictureList: [],
			videoList: [],
			detailPictureList: [],
			skuArr: [], // sku
			showAllSpec: false,
			price: '',
			discountPrice: '', // 折扣金额
			stock: '',
			videoPath: '',
			switchDiscounts: 0,
			warnShowIndex: '',
			endTime: endTime,
			pathway: this.data && this.data.addressType == 'merchant' ? 0 : 1, // 线上线下途径
			showPathwayLine: false,
			productSpecList: [],
			location: {},
			switchSalesReturn: this.data && this.data.product && this.data.product.returnAble !== undefined ? this.data.product.returnAble : 1, // 之前注释了
			initSwitchSalesReturn: initSwitchSalesReturn,
			phone: this.data && this.data.phone ? this.data.phone : '', // 活动途径选择到店时填的物流电话
			linkman: this.data && this.data.linkman ? this.data.linkman : '', // 活动途径选择到店时填的收货人姓名
			freeShippAreaList: [], // 物流模板中的包邮区域列表（省）
			addressData: null,
			categoryList: null, // 活动分类列表
			logisticstempleData: {},
			// routerParams
			isSelfSell: routerParams && routerParams.isSelfSell,
			autoFinishTime: '',
			isLockInrewardBonus: this.data && this.data.product.isLockInrewardBonus && this.isBranchStore && this.activityType === 'inreward', // 锁分佣
		}


		//当前页面保留的sku数据
		this.specificationData = null

		this.showImageAdd = true;
		if (this.data && this.data.product && this.data.product.sourceType == 'agent') {
			if (this.data.product.store && api.d.user && this.data.product.storeCode != api.d.user.merchantCode) {
				this.showImageAdd = false
			}
		}
	}

	componentDidMount() {
		console.log('*******商品管理的内容!!!!!**********')
		this.listenerLocationSelect = DeviceEventEmitter.addListener('locationSelect', this.locationSelectEvent)
		// this.info();
		this.apiGoodInfo()
	}

	componentWillUnmount() {
		this.listenerLocationSelect.remove()
		this.setState = (state, callback) => {
			return
		}
	}

	// apis
	apiGoodInfo = () => {
		this.setState({ status: 'loading' });
		api.getEventProductInfo(this.props.navigation.state.params.data.code, this.getGoodInfoSuccess, this.getGoodInfoError)
	}
	getGoodInfoSuccess = (status, resultCode, message, data) => {
		console.warn('即将要编辑活动的详细信息：', data.product.isLockInrewardBonus)
		if (data) {
			this.data = data

			this.filleterInfo(data)
			this.setState({
				sourceType: data.product.sourceType,
				isSuccess: true,
				isLockInrewardBonus: this.data.product.isLockInrewardBonus && this.isBranchStore && this.activityType === 'inreward', // 锁分佣
			})
		}
	}
	getGoodInfoError = (status, resultCode, message, data) => {
		setTimeout(() => {
			this.exitView()
		}, 3500)
	}
	filleterInfo = (data) => {
		this.activityType = 'original'
		this.data = data
		if (this.data) {
			this.activityType = this.data.typeCode;
		}
		let nowTime = new Date().getTime();
		// let endTime = new Date(nowTime + 10 * 365 * 24 * 60 * 60 * 1000);
		let endTime = new Date(data.endTime)
		let pictureList = [];
		let videos = [];
		let detailPictureList = [];

		let switchDiscounts = 0;
		let discountPrice = '';
		//全民赚佣-佣金金额
		let bonus = '';
		this.bIsSelf_Sell = false;  //代理商是否是自己（自卖）
		//物流模板code
		this.logistictempCode = null;
		//收货地址数据
		let addressData = {}
		//分类数据 null不修改分类
		let categoryList = null
		if (this.data) {
			if (this.data.provinceName && this.data.provinceCode) {
				addressData.provinceName = this.data.provinceName;
				addressData.provinceCode = this.data.provinceCode;
			} else {
				addressData.address = this.data.address
			}
			if (this.data.cityName && this.data.cityCode) {
				addressData.cityName = this.data.cityName;
				addressData.cityCode = this.data.cityCode;
			}
			if (this.data.areaName && this.data.areaCode) {
				addressData.areaName = this.data.areaName;
				addressData.areaCode = this.data.areaCode;
			}
			if (this.data.street) {
				addressData.street = this.data.street;
			}
			if (this.data.phone) {
				addressData.phone = this.data.phone;
			}
			if (this.data.linkman) {
				addressData.linkman = this.data.linkman;
			}

			if (this.data.product && this.data.product.storeCode && this.data.merchant && this.data.merchant.code) {
				if (this.data.merchant.code == this.data.product.storeCode) {
					this.bIsSelf_Sell = true;
				}
			}
			if (this.data && this.data.fileJson) {
				var file = JSON.parse(this.data.fileJson)
				pictureList = file.illustration;
			}
			var video = null;
			if (pictureList.length > 0 && util.isVideo(pictureList[pictureList.length - 1])) {
				video = pictureList[pictureList.length - 1];
				pictureList.splice(pictureList.length - 1, 1);
				videos.push(video);
			}

			// 长图
			if (this.data && this.data.fileJson) {
				var file = JSON.parse(this.data.fileJson)
				detailPictureList = file.longPicture;
			}
			// sku
			let skus = []
			skus = this.data.onshelf && this.data.onshelf.onshelfSkus ? JSON.parse(JSON.stringify(this.data.onshelf.onshelfSkus)) : [];
			for (let i = 0; i < skus.length; i++) {
				skus[i].price = util.fen2yuan(skus[i].price, true)
				if (this.data.inRewardEventProduct && this.data.inRewardEventProduct.length > 0) {
					skus[i].referencePrice = util.fen2yuan(this.data.inRewardEventProduct[i].referencePrice, true)
				}
				if (this.data.originalEventProducts && this.data.originalEventProducts.length > 0) {
					skus[i].referencePrice = util.fen2yuan(this.data.originalEventProducts[i].referencePrice, true)
				}
			}

			if (this.data.product) {
				for (let i = 0; i < this.data.product.skus.length; i++) {
					if (skus[i]) {
						skus[i].stock = this.data.product.skus[i].stock;
						skus[i].damagePrice = util.fen2yuan(this.data.product.skus[i].damagePrice, true)
						skus[i].channelPrice = util.fen2yuan(this.data.product.skus[i].price, true)
						if (this.data.product.skus[i].weight) {
							skus[i].weight = this.data.product.skus[i].weight / 1000
						}
					}
				}
				this.logistictempCode = this.data.product.orderLogisticsTemple ? this.data.product.orderLogisticsTemple.code : null;
			}

			if (skus.length > 0) {
				if (this.activityType == 'universalRebate' && this.data.rebateEventProducts) {
					// 折后金额
					if (this.data.rebateEventProducts[0].discountPrice) {
						switchDiscounts = 1;
						discountPrice = util.fen2yuan(this.data.rebateEventProducts[0].discountPrice, true);
					}
					for (var i = 0; i < this.data.rebateEventProducts.length; i++) {
						if (skus[i]) {
							skus[i].bonus = util.fen2yuan(this.data.rebateEventProducts[i].bonus, true);
							if (this.data.rebateEventProducts && this.data.rebateEventProducts.length > 0) {
								skus[i].referencePrice = util.fen2yuan(this.data.rebateEventProducts[i].referencePrice, true)
							}
						}
					}
				} else if (this.activityType == 'inreward' && this.data.inRewardEventProduct) {
					// 折后金额
					if (this.data.inRewardEventProduct[0].discountPrice) {
						switchDiscounts = 1;
						discountPrice = util.fen2yuan(this.data.inRewardEventProduct[0].discountPrice, true);
					}
				} else if (this.activityType == 'original' && this.data.originalEventProducts) {
					// 折后金额
					if (this.data.originalEventProducts[0].discountPrice) {
						switchDiscounts = 1;
						discountPrice = util.fen2yuan(this.data.originalEventProducts[0].discountPrice, true);
					}
				}
			}
			for (let i = 0; i < skus.length; i++) {
				if (this.activityType == 'inreward') {
					skus[i].bonus = util.fen2yuan(this.data.inRewardEventProduct[i].bonus, true)
					skus[i].managerBonus = util.fen2yuan(this.data.inRewardEventProduct[i].managerBonus, true)
					// skus[i].bonus = util.fen2yuan(this.data.inRewardEventProduct[0].bonus, true)
					// skus[i].managerBonus = util.fen2yuan(this.data.inRewardEventProduct[0].managerBonus, true)
				}
			}
			// 商品分类
			if (this.data.categoryCodes) {
				for (var i = 0; i < this.data.categoryCodes.length; i++) {
					if (this.data.categoryCodes[i] && this.data.categoryCodes[i].typeCode && this.data.categoryCodes[i].name) {
						if (categoryList === null) {
							categoryList = []
						}
						var item = {}
						item.name = this.data.categoryCodes[i].name
						item.code = this.data.categoryCodes[i].typeCode
						categoryList.push(item)
					}
				}
			}

			let location = { addr: '', lng: 0, lat: 0 }
			if (this.data && this.data.product) {
				if (this.data.product.typeCode == 'service') {
					location = {
						addr: this.data.product.store.addr,
						lng: this.data.product.store.lng,
						lat: this.data.product.store.lat
					};
				} else if (this.data.product.typeCode == 'logistics') {
					if (this.data.address) {
						location = {
							id: -2,
							name: '',
							addr: this.data.address ? this.data.address : '',
							lng: this.data.lng,
							lat: this.data.lat
						};
					} else {
						var merchantData = this.data.merchant;
						location = {
							id: merchantData.merchantCityId,
							name: '',
							addr: merchantData.addr,
							lng: merchantData.lng,
							lat: merchantData.lat
						};
					}
				}
			}

			let initSwitchSalesReturn = true
			if (this.state.editeType !== '自卖商品') {
				initSwitchSalesReturn = this.data && this.data.product && this.data.product.returnAble !== undefined ? this.data.product.returnAble : 1
			}

			this.setState({
				title: this.data && this.data.title ? this.data.title : '',
				description: this.data && this.data.description ? this.data.description : '',
				tagName: this.data && this.data.tagName ? this.data.tagName : '',
				tagCode: this.data && this.data.tagCode ? this.data.tagCode : '',
				pictureList,
				videoList: videos,
				detailPictureList: detailPictureList,
				skuArr: skus, // sku
				discountPrice: discountPrice, // 折扣金额
				switchDiscounts: switchDiscounts,
				endTime,
				pathway: this.data && this.data.addressType == 'merchant' ? 0 : 1, // 线上线下途径
				location,
				phone: this.data && this.data.phone ? this.data.phone : '', // 活动途径选择到店时填的物流电话
				linkman: this.data && this.data.linkman ? this.data.linkman : '', // 活动途径选择到店时填的收货人姓名
				addressData,
				categoryList, // 活动分类列表
				switchSalesReturn: this.data && this.data.product && this.data.product.returnAble !== undefined ? this.data.product.returnAble : 1, // 之前注释了
				initSwitchSalesReturn: initSwitchSalesReturn,
				autoFinishTime: this.data && this.data.product && this.data.product.autoFinishTime !== undefined ? this.data.product.autoFinishTime + '' : '1'
			})
		}
		this.info()
	}

	// 是否可以包邮（根据物流模板）
	canFreeShippFromLogistictemp = (provinceCode) => {
		if (!this.logistictempCode) {
			return true;
		}

		for (var i = 0; i < this.state.freeShippAreaList.length; i++) {
			if (provinceCode == this.state.freeShippAreaList[i].provinceCode) {
				return true;
			}
		}
		return false;
	}

	info = () => {
		if (this.data) {
			api.productSpecList(this.data.product.code, this.productSpecListSuccess, this.productSpecListError);
			if (this.logistictempCode) {
				// 物流模板中的包邮区域列表（省） 当代理商选择到店商品时，需要代理商填收货地址，收货地址中的省份code在包邮区域列表中（freeShippAreaList）则可以发活动，反之不能发活动
				// 旧数据没有物流模板的都是包邮，可以发活动
				api.logisics_detail_info(this.logistictempCode,
					(status, resultCode, message, data) => {
						if (data) {
							this.setState({
								freeShippAreaList: data.freeShippAreaList,
								logisticstempleData: data
							})
						}
					},
					(status, resultCode, message, data) => {
						Toast.show('获取物流模板失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
					},
				)
			}
		}
	}

	productSpecListSuccess = (status, resultCode, message, data) => {
		if (data) {
			this.setState({ productSpecList: data });
		}
		this.setState({ status: 'content' });
	}

	productSpecListError = (status, resultCode, message, data) => {
		Toast.show('获取规格清单失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
		this.setState({ status: 'content' });
	}

	btnSelectTag = () => {
		// 复用新增活动的分类选择页面
		this.openView('MerchantActivityNewTagSelect', {
			select: this.selectTag,
			tagCode: this.state.tagCode,
			isShowTagCode: true
		});
	}

	selectTag = (data) => {
		if (data) {
			this.setState({ tagCode: data.code, tagName: data.name })
		}
	}

	changeEventType = (list) => {
		this.setState({ categoryList: list });
	}

	btnSelectCategory = () => {
		if (api.d.user) {
			var params = {}
			params.storeCode = api.d.user.merchantCode
			params.countEvent = 0
			params.excludeEmpty = 0
			params.statuses = JSON.stringify([1, 2, 4])
			this.openView('MerchantCardCategorySelectPage', {
				merchantCode: api.d.user.merchantCode,
				onPressAllFunc: this.changeEventType,
				categorySelectsList: this.state.categoryList,
				eventTypeParams: params,
				bSelects: true
			})
		}
	}

	locationSelectEvent = (e) => {
		this.setState({ location: e })
	}

	// 编辑规格
	selectSkus = () => {
		if (!this.checkDiscountPrice()) {
			return;
		}
		let data = {
			onPress: this.saveSpecification,
			skuArr: this.state.skuArr,
			productData: this.data.product,
			productSpecList: this.state.productSpecList,
			activityType: this.activityType,
			editeType: this.state.editeType,
			bIsSelf_Sell: this.bIsSelf_Sell,
			isLockSku: this.data.product.isLockSku,
			isLockInrewardBonus: this.data.product.isLockInrewardBonus && this.isBranchStore && this.activityType === 'inreward', // 锁分佣
			isShowWeight: (this.state.logisticstempleData.chargeType && this.state.logisticstempleData.chargeType === 1 && this.state.sourceType === 'self_sell') ? true : false
		}
		if (this.state.switchDiscounts) {
			data.discountPrice = this.state.discountPrice;
		}
		this.openView('ActivityEditSpecification', data)
	}

	showPathwayLine = () => {
		this.setState({ showPathwayLine: true });
	}

	showPathLineOff = (line) => {
		if (line < 0) {
			this.setState({ showPathwayLine: false });
		} else {
			this.setState({ showPathwayLine: false, pathway: line });
		}
	}

	checkDiscountPrice = () => {
		// 优惠金额检查
		if (this.state.switchDiscounts) {
			if (this.state.discountPrice.length == 0) {
				Toast.show('请填写优惠金额', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
				return false
			}
			if (!util.checkYuan(this.state.discountPrice)) {
				return false
			}
			var discountPriceFen = parseFloat(this.state.discountPrice);
			discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);
			discountPriceFen = parseInt(discountPriceFen);
			if (discountPriceFen < 1) {
				Toast.show('优惠金额不能小于0.01元', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
				return false
			}
		}
		return true;
	}

	// 单位元
	checkSku = (data) => {
		if (!this.checkDiscountPrice()) {
			return false
		}

		if (this.activityType == 'original' || this.activityType == 'universalRebate' || this.activityType == 'inreward') {
			//新增自卖活动-四种玩法
			//计算收益
			var earningsFen = this.getEarnings(data).earningsFen;        //三种活动玩法的收益
			// if (earningsFen <= 0) {
			//     Toast.show('收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
			//     return false;
			// }
		}

		return true;
	}
	// 存储从更多规格返回的规格
	saveSpecification = (data) => {
		if (!data) {
			return;
		}
		this.specificationData = data;
		// let skuArrTemp = [];
		// for (let i = 0; i < data.skuArr.length; i++) {
		//     skuArrTemp.push(data.skuArr[i])
		// }
		this.setState({ skuArr: data.skuArr });
	}

	onSelectDate = (data) => {
		var endTime = util.format(data, "YYYY-MM-DD HH:mm") + ":00"
		this.setState({ endTime: data, warnShowIndex: '' });
	}

	addressViewCallBack = (data) => {
		this.setState({ addressData: data });
	}

	// 计算收益（传入单位元）
	getEarnings = (data) => {
		var earningsFen = 0;        //三种活动玩法的收益
		var priceFen = data.price ? util.yuan2fen(data.price) : 0;
		priceFen = parseInt(priceFen)
		if (this.activityType == 'universalRebate') {
			var bonusFen = data.bonus ? util.yuan2fen(data.bonus) : 0;
			bonusFen = parseInt(bonusFen);
			earningsFen -= bonusFen;
		}

		if (this.activityType == 'inreward') {
			//名片商城
			var managerBonusFen = data.managerBonus ? util.yuan2fen(data.managerBonus) : 0;
			managerBonusFen = parseInt(managerBonusFen);
			earningsFen -= managerBonusFen;

			var bonusFen = data.bonus ? util.yuan2fen(data.bonus) : 0;
			bonusFen = parseInt(bonusFen);
			earningsFen -= bonusFen;
		}

		//收益扣除优惠金额
		if (this.state.switchDiscounts) {
			var discountPriceFen = parseFloat(this.state.discountPrice);
			discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);
			discountPriceFen = parseInt(discountPriceFen);

			earningsFen -= discountPriceFen;
		}

		return { earningsFen: earningsFen };
	}

	getSpecificationItemView = (data, index) => {
		let priceTypeText = "零售价";

		if (this.activityType == 'inreward') {
			priceTypeText = "零售价";
		}
		//计算收益
		let earningsFen = this.getEarnings(data).earningsFen;        //三种活动玩法的收益
		return (
			<View style={{ paddingLeft: Display.w1(15), marginTop: index > 0 ? Display.w1(10) : 0 }} key={index}>
				<TextView style={{ fontSize: 12, color: '#a0a0a0' }}>{data.name}</TextView>
				<View style={[styles.line, styles.middle, { marginTop: Display.w1(5), flexWrap: 'wrap' }]}>
					{
						this.state.editeType !== '自卖商品' ?
							<TextView style={{
								fontSize: 12,
								color: '#a0a0a0',
								marginRight: Display.w1(30)
							}}>{'出厂价' + '：¥' + (data.channelPrice ? data.channelPrice : '暂无')}</TextView> : null
					}

					<TextView style={{
						fontSize: 12,
						color: '#a0a0a0',
						marginRight: Display.w1(30)
					}}>{priceTypeText + '：¥' + data.price}</TextView>
					{
						this.state.editeType === '自卖商品' ?
							<TextView style={{
								fontSize: 12,
								color: '#a0a0a0',
								marginRight: Display.w1(15)
							}}>{'参考价：¥' + (data.referencePrice ? data.referencePrice : 0)}</TextView> : null
					}

					<TextView style={{
						fontSize: 12,
						color: '#a0a0a0',
						marginRight: Display.w1(30)
					}}>{'库存：' + data.stock}</TextView>
					{
						// this.state.sourceType === 'self_sell' ? '允许上传': '禁止上传'
						data.weight && this.state.logisticstempleData.chargeType === 1 && this.state.sourceType === 'self_sell' ?
							<TextView style={{
								fontSize: 12,
								color: '#a0a0a0',
								marginRight: Display.w1(30)
							}}>{'重量：' + data.weight + ' kg/份'}</TextView> : null
					}
					{
						this.activityType == 'inreward' && data.managerBonus && !has365() ?
							<TextView style={{
								fontSize: 12,
								color: '#a0a0a0',
								marginRight: Display.w1(30)
							}}>{'事业合伙人提成金：¥ ' + data.managerBonus}</TextView>
							: null
					}
					{
						this.activityType == 'inreward' && data.bonus && !has365()?
							<TextView style={{
								fontSize: 12,
								color: '#a0a0a0',
								marginRight: Display.w1(30)
							}}>{'共享合伙人提成金：¥ ' + data.bonus}</TextView>
							: null
					}
					{
						this.activityType == 'universalRebate' && data.bonus ?
							<TextView style={{
								fontSize: 12,
								color: '#a0a0a0',
								marginRight: Display.w1(30)
							}}>{'佣金金额：¥' + data.bonus}</TextView>
							: null
					}
				</View>
				<View style={[styles.line, styles.middle, { width: '100%' }]}>
					{
						this.data && this.data.product && this.data.product.typeCode == 'deposit' ?
							<TextView style={{ color: '#a0a0a0', fontSize: 12 }}>{'违约金：¥' + data.damagePrice}</TextView>
							: null
					}
				</View>
			</View>
		);
	}

	renderSpecificationView = () => {
		let arr = [];
		let length = this.state.skuArr.length;
		if (!this.state.showAllSpec && this.state.skuArr.length > 2) {
			length = 2;
		}

		for (let i = 0; i < length; i++) {
			let item = this.state.skuArr[i];
			arr.push(this.getSpecificationItemView(item, i));
		}
		return (
			<View style={{ paddingBottom: Display.w1(15) }}>
				<View>
					{arr}
					{
						this.state.skuArr.length > 2 ?
							<View style={[styles.centerView, { width: '100%', marginTop: Display.w1(15) }]}>
								<TouchableOpacity style={[styles.line, styles.middle]} onPress={press.onPress(() => {
									this.setState({ showAllSpec: !this.state.showAllSpec });
								})}>
									<TextView style={{
										fontSize: 12,
										color: '#a0a0a0',
										marginRight: Display.w1(10)
									}}>{this.state.showAllSpec ? "收起隐藏" : "展开查看"}</TextView>
									{
										this.state.showAllSpec ?
											<ArrowUp stroke={'#a0a0a0'} width={Display.w1(8)} height={Display.w1(6)} />
											:
											<ArrowDown stroke={'#a0a0a0'} width={Display.w1(8)} height={Display.w1(6)} />
									}
								</TouchableOpacity>
							</View>
							:
							null
					}
				</View>
			</View>
		);
	}

	renderContentView = () => {
		var rightView = <TouchableOpacity style={[styles.line, styles.middle, { marginRight: Display.w1(15) }]}
			onPress={press.onPress(() => {
				this.openView('HtmlContent', {
					content: {
						title: '说明',
						url: IndustryConstant.link_playIntroduce
					}
				});
			})}>
			<Image style={{ width: Display.w1(20), height: Display.w1(20) }} source={require("../../img/icon/help.png")} />
		</TouchableOpacity>;

		let pathwayStr = ''
		if (this.data && this.data.product) {
			if (util.getTypeCodeType(this.data.product.typeCode) == 'VirtualProduct') {
				pathwayStr = util.getProductTypeCodeName(this.data.product.typeCode);
			} else if (util.getTypeCodeType(this.data.product.typeCode) == 'EntityProduct') {
				if (this.state.pathway == 0) {
					pathwayStr = '到店商品';
				} else if (this.state.pathway == 1) {
					pathwayStr = '物流商品';
				}
			}
		}
		//到店 并且 不是到渠道商到店
		let bFreeShipp = true;
		if (this.data && this.data.product && util.getTypeCodeType(this.data.product.typeCode) == 'EntityProduct') {
			if (this.logistictempCode && this.state.pathway == 0 && !(this.data.product.typeCode == 'service' && !this.bIsSelf_Sell)) {
				if (this.receiveAddressRdf) {
					var addressData = this.receiveAddressRdf.backAddress();
					if (addressData && addressData.provinceCode) {
						var provinceCode = addressData.provinceCode;
						bFreeShipp = this.canFreeShippFromLogistictemp(provinceCode);
					}
				}
			}
		}

		var categoryListView = null;
		if (this.state.categoryList && this.state.categoryList.length > 0) {
			var arr = [];
			for (var i = 0; i < this.state.categoryList.length; i++) {
				if (i >= 2) {
					arr.push(
						<TextView key={'index' + i} style={{ fontSize: 12, color: "#202020" }}>…</TextView>
					)
					break;
				}
				arr.push(
					<View key={'index' + i} style={[styles.centerView, {
						height: Display.w1(28),
						maxWidth: Display.w1(150),
						minWidth: Display.w1(72),
						marginRight: Display.w1(12),
						paddingHorizontal: Display.w1(10),
						borderRadius: 14,
						backgroundColor: '#f6f7f8'
					}]}>
						<TextView style={{ fontSize: 12, color: "#202020" }}>{this.state.categoryList[i].name}</TextView>
					</View>
				)
			}
			categoryListView = <View style={[styles.editLine]}>
				{arr}
			</View>
		} else {
			categoryListView = <View style={[styles.editLine]}>
				<View key={'index' + i} style={[styles.centerView, {
					height: Display.w1(28),
					maxWidth: Display.w1(150),
					minWidth: Display.w1(72),
					marginRight: Display.w1(12),
					paddingHorizontal: Display.w1(10),
					borderRadius: 14,
					backgroundColor: '#f6f7f8',
				}]}>
					<TextView style={{ fontSize: 12, color: "#202020" }}>{'未分类'}</TextView>
				</View>
			</View>
		}

		return (
			<View style={styles.container}>
				<TitleBar leftView={this.getBackView()} titleView={'商品编辑'} rightView={rightView} />
				<ScrollView keyboardShouldPersistTaps={'handled'}>
					{
						this.data && this.data.product && util.getTypeCodeType(this.data.product.typeCode) == 'VirtualProduct' ?
							<View>
								<View style={[styles.middle, styles.line, {
									height: Display.w1(45),
									paddingLeft: Display.w1(15),
									paddingRight: Display.w1(15)
								}]}>
									<TextView style={{ fontSize: 16, color: '#323232' }}>商品属性</TextView>
									<View style={styles.flex} />
									<TextView style={{
										fontSize: 14,
										color: '#323232',
										marginRight: Display.w1(10)
									}}>{pathwayStr}</TextView>
								</View>
								<Divider background={'#eeeeee'} />
							</View>
							: null
					}
					<TouchableOpacity onPress={press.onPress(this.btnSelectTag)} style={[styles.middle, styles.line, {
						height: Display.w1(45),
						paddingLeft: Display.w1(15),
						paddingRight: Display.w1(15)
					}]}>
						<TextView style={{ fontSize: 16, color: '#323232' }}>行业分类</TextView>
						<View style={styles.flex} />
						<TextView style={{ fontSize: 14, color: '#323232' }}>{this.state.tagName}</TextView>
						<View style={{ width: Display.w1(6) }}></View>
						<ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)} />
					</TouchableOpacity>
					<Divider background={'#eeeeee'} />
					<TouchableOpacity onPress={press.onPress(this.btnSelectCategory)}
						style={[styles.middle, styles.line, {
							height: Display.w1(45),
							paddingLeft: Display.w1(15),
							paddingRight: Display.w1(15)
						}]}>
						<TextView style={{ fontSize: 16, color: '#323232' }}>商品分类</TextView>
						<View style={styles.flex} />
						{categoryListView}
						<View style={{ width: Display.w1(6) }}></View>
						<ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)} />
					</TouchableOpacity>
					<View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
					<View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15) }]}>
						<TextView style={{ fontSize: 16, color: '#323232' }}>标题</TextView>
					</View>
					<View style={[styles.middle, styles.line, {
						height: Display.w1(45),
						paddingLeft: Display.w1(15),
						paddingRight: Display.w1(15)
					}]}>
						<TextInput placeholder="例如：韩版复古皮鞋，新潮时尚款" placeholderTextColor={"#a0a0a0"} maxLength={50}
							value={this.state.title}
							onChangeText={(text) => {
								this.setState({ title: text });
							}}
							style={[{ flex: 1, fontSize: 14, color: '#323232' }]}
						/>
						<TextView style={{
							fontSize: 12,
							color: '#a0a0a0',
							marginLeft: Display.w1(15)
						}}>{this.state.title.length + '/50'}</TextView>
					</View>
					<Divider background={'#eeeeee'} />
					<View
						style={[styles.middle, styles.line, { marginTop: Display.w1(10), paddingLeft: Display.w1(15) }]}>
						<TextView style={{ fontSize: 16, color: '#323232' }}>描述</TextView>
					</View>
					<View style={{
						paddingLeft: Display.w1(15),
						paddingRight: Display.w1(15),
						paddingTop: Display.w1(10),
						paddingBottom: Display.w1(10)
					}}>
						<AutoExpandingInput onChangeText={(content) => {
							this.setState({ description: content })
						}}
							fontSize={14}
							height={Display.w1(80)}
							maxLength={600}
							placeholder="例如：货源/商品详情说明等(选填)"
							multiline={true}
							value={this.state.description} />
						<View style={[styles.flex, styles.bottom]}>
							<TextView style={{
								fontSize: 12,
								color: '#a0a0a0'
							}}>{this.state.description.length + '/600'}</TextView>
						</View>
					</View>
					<View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
					<View style={[{
						marginTop: Display.w1(10),
						paddingLeft: Display.w1(15),
						paddingRight: Display.w1(15)
					}]}>
						{/*<TextView style={{fontSize: 16, color: '#323232'}}>视频图片</TextView>*/}
						<View style={[styles.line, styles.middle]}>
							<TextView style={{ fontSize: 16, color: '#323232' }}>视频图片</TextView>
							<View style={styles.flex} />
							<TouchableOpacity onPress={press.onPress(this.resetPicture)}>
								<TextView style={{ fontSize: 14, color: global_mainColor.mainColor }}>还原删除</TextView>
							</TouchableOpacity>
						</View>
						<TextView style={{
							fontSize: 12,
							color: '#a0a0a0',
							marginTop: Display.w1(6)
						}}>{standard.IMAGE_DEFAULT}</TextView>
					</View>
					{/*活动配图*/}
					<View style={[{ marginLeft: Display.w1(15), marginTop: Display.w1(10) }]}>
						<ActivityNewMedia
							isEnableUpload={this.state.sourceType === 'self_sell' ? '允许上传' : '禁止上传'}
							data={this.state.pictureList}
							size={6}
							width={1000}
							height={1000}
							videoText={"视频(选填)"}
							imageText={"轮播图"}
							onSave={(arr) => {
								this.setState({ pictureList: arr })
							}
							}
							showImageAdd={this.showImageAdd}
							parentWidth={Display.w1(345)}
							video={true}
							dataVideo={this.state.videoList}
							videoPath={this.state.videoPath}
							onSaveVideo={(arr, Path) => {
								this.setState({ videoList: arr, videoPath: Path })
							}
							}
							upload={api.uploadFile} uploads={api.uploadFiles}
							uploadPath="merchant/event" />
					</View>
					<View style={[{
						marginTop: Display.w1(20),
						paddingLeft: Display.w1(15),
						paddingRight: Display.w1(15)
					}]}>
						<TextView style={{ fontSize: 12, color: '#a0a0a0' }}>{standard.IMAGE_DETAIL}</TextView>
					</View>
					<View
						style={[{ marginLeft: Display.w1(15), marginTop: Display.w1(10), marginBottom: Display.w1(15) }]}>
						<ActivityNewMedia
							isEnableUpload={this.state.sourceType === 'self_sell' ? '允许上传' : '禁止上传'}
							data={this.state.detailPictureList}
							size={18}
							imageText={"详情长图"}
							onSave={(arr) => {
								this.setState({ detailPictureList: arr })
							}
							}
							showImageAdd={this.showImageAdd}
							parentWidth={Display.w1(345)}
							video={false}
							upload={api.uploadFile} uploads={api.uploadFiles}
							uploadPath="merchant/event" />
					</View>
					<View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
					{/*商品规格*/}
					<TouchableOpacity style={[styles.middle, styles.line, {
						height: Display.w1(45),
						paddingLeft: Display.w1(15),
						paddingRight: Display.w1(15)
					}]}
						onPress={press.onPress(this.selectSkus)}
					>
						<TextView style={{ fontSize: 16, color: '#323232' }}>规格及库存</TextView>
						<View style={styles.flex} />
						<TextView style={{ fontSize: 12, color: '#ff130b', marginRight: Display.w1(10) }}>编辑规格</TextView>
						<ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#ff130b'} />
					</TouchableOpacity>
					<TextTip />
					{
						this.renderSpecificationView()
					}
					<View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
					<View>
						<View style={[styles.middle, styles.line, {
							height: Display.w1(45),
							paddingLeft: Display.w1(15),
							paddingRight: Display.w1(15)
						}]}>
							<TextView style={{ fontSize: 16, color: '#323232' }}>分享优惠</TextView>
							<View style={styles.flex} />
							<NoOrOff data={this.state.switchDiscounts} />
							<MySwtich
								checkedColor={global_mainColor.mainColor}
								unCheckColor={'#c7c7c7'}
								buttonWidth={Display.w1(48)}
								buttonHeight={Display.w1(14) * 2}
								borderRadius={Display.w1(14)}
								borderWidth={0}
								marginLeft={5}
								state={this.state.switchDiscounts}
								onCheckChangeListener={(isCheck) => {
									if (isCheck) {
										this.setState({ switchDiscounts: 1 });
									} else {
										this.setState({ switchDiscounts: 0 });
									}
								}}
							/>
						</View>
					</View>
					{
						this.state.switchDiscounts == 1 ?
							<View>
								<View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
								<View style={[styles.center, {
									marginTop: Display.w1(10),
									paddingLeft: Display.w1(15),
									paddingRight: Display.w1(15),
								}]}>
									<TextView style={{ fontSize: 16, color: '#323232' }}>优惠金额</TextView>
									<View style={[styles.line, styles.middle, {
										marginTop: Display.w1(10),
										marginBottom: Display.w1(10)
									}]}>
										<TextView style={{ fontSize: 14, color: '#a0a0a0' }}>用户分享商品后购买获得的优惠</TextView>
										<View style={styles.flex} />
										<TextView style={{ fontSize: 14, color: '#323232' }}>¥</TextView>
										<TextInput placeholder="优惠金额" placeholderTextColor={"#a0a0a0"}
											keyboardType="numeric"
											value={this.state.discountPrice}
											onChangeText={(text) => {
												this.setState({ discountPrice: text });
											}}
											style={[{
												flex: 1,
												textAlign: 'center',
												fontSize: 14,
												color: '#323232'
											}]}
										/>
									</View>
								</View>
							</View>
							: null
					}
					<View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
					{
						this.data && this.data.product && this.data.product.typeCode == 'deposit' ?
							<View style={{
								paddingTop: Display.w1(5),
								paddingBottom: Display.w1(5),
								paddingLeft: Display.w1(15),
								paddingRight: Display.w1(15)
							}}>
								<View style={[styles.line, styles.middle]}>
									<TextView style={{ fontSize: 16, color: '#323232' }}>截止时间</TextView>
									<View style={styles.flex} />
									<TextView style={{
										fontSize: 14,
										color: '#323232',
										marginTop: 5
									}}>{util.format(this.data.product.endTime, "YYYY-MM-DD HH:mm")}</TextView>
								</View>
								{/*<TextView style={{fontSize:14, color:'#f60b15'}}>定金商品请在仓储管理或货源管理里面修改截止时间</TextView>*/}
								<TextView style={{
									fontSize: 11,
									color: '#f60b15',
									marginTop: Display.w1(10),
									marginBottom: Display.w1(10)
								}}>定金商品不可修改截止时间</TextView>
							</View>
							:
							<View style={[styles.middle, styles.line, {
								height: Display.w1(45),
								paddingLeft: Display.w1(15),
								paddingRight: Display.w1(15)
							}]}>
								<TextView style={{ fontSize: 16, color: '#323232' }}>设置截止时间</TextView>
								<View style={styles.flex} />
								{
									this.state.warnShowIndex == 'endTime' ?
										<Image style={{
											height: Display.w1(15),
											width: Display.w1(15),
											tintColor: '#f60b15'
										}} source={require("../../img/task/Personaldetails_normal_report.png")} />
										: null
								}
								<DatePicker ref={(picker) => {
									this.picker = picker
								}} format={"YYYY-MM-DD HH:mm"} color={'#323232'} fontSize={14} simple={false}
									onSelect={this.onSelectDate} time={this.state.endTime} />
								<View style={{ width: Display.w1(15) }} />
								<ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'} />
							</View>
					}
					{
						this.data && this.data.product && util.getTypeCodeType(this.data.product.typeCode) == 'EntityProduct' ?
							<View>
								<View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
								{
									this.data.product.typeCode == 'service' ?
										<React.Fragment>
											{/*到渠道商到店*/}
											<View style={[styles.middle, styles.line, {
												height: Display.w1(45),
												paddingLeft: Display.w1(15),
												paddingRight: Display.w1(15)
											}]}>
												<TextView style={{ fontSize: 16, color: '#323232' }}>商品途径</TextView>
												<View style={styles.flex} />
												<TextView style={{
													fontSize: 12,
													color: '#a0a0a0',
													marginRight: Display.w1(10)
												}}>{'到店商品'}</TextView>
											</View>
											<View style={{
												marginLeft: Display.w1(15),
												height: 1,
												backgroundColor: "#eeeeee"
											}} />
											<React.Fragment>
												<View style={{
													marginLeft: Display.w1(15),
													height: 1,
													backgroundColor: "#eeeeee"
												}} />
												<TouchableOpacity onPress={press.onPress(() => {
													return
													this.openView('LocationSelect', {
														selectEvent: 'locationSelect',
														location: this.state.location
													})
												})}>
													<View style={[styles.middle, styles.line, {
														height: Display.w1(45),
														paddingLeft: Display.w1(15),
														paddingRight: Display.w1(15)
													}]}>
														<TextView style={{
															fontSize: 16,
															color: '#323232'
														}}>提货地址</TextView>
														<View style={styles.flex} />
														{
															this.state.location && this.state.location.addr ?
																<TextView style={{
																	fontSize: 12,
																	color: '#a0a0a0',
																	width: Display.w1(230)
																}} ellipsizeMode={"tail"}
																	numberOfLines={2}>{this.state.location.addr}</TextView>
																: null
														}
														{/*<TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.location && this.state.location.addr ? '（已定位）' : '（未定位）'}</TextView>*/}
														<ArrowRight width={Display.w1(8)}
															height={Display.w1(12)}
															backgroundColor={'#c7c7c7'} />
													</View>
												</TouchableOpacity>
											</React.Fragment>
										</React.Fragment>
										:
										<React.Fragment>
											<View style={[styles.middle, styles.line, {
												height: Display.w1(45),
												paddingLeft: Display.w1(15),
												paddingRight: Display.w1(15)
											}]}
												onPress={press.onPress(this.showPathwayLine)}
											>
												<TextView style={{ fontSize: 16, color: '#323232' }}>商品途径</TextView>
												<View style={styles.flex} />
												<TextView style={{
													fontSize: 12,
													color: '#a0a0a0',
													marginRight: Display.w1(10)
												}}>{pathwayStr}</TextView>
												<ArrowRight width={Display.w1(8)} height={Display.w1(12)}
													stroke={'#c7c7c7'} />
											</View>
											<View style={{
												marginLeft: Display.w1(15),
												height: 1,
												backgroundColor: "#eeeeee"
											}} />
										</React.Fragment>
								}
							</View>
							: null
					}
					{this.changeAffidavitTimer()}
					{
						this.state.pathway == 1 && !(pathwayStr === '定金') && !(pathwayStr === '虚拟商品') && this.state.editeType === '自卖商品' ?
							this.freightTemplateView()
							: null
					}
					{this.refundView()}
					<View style={[styles.middle]}>
						<TouchableOpacity style={[styles.centerView, {
							width: Display.w1(345),
							height: Display.w1(44),
							marginTop: Display.w1(35),
							marginBottom: Display.w1(35),
							borderRadius: Display.w1(22),
							backgroundColor: global_mainColor.mainColor
						}]}
							onPress={press.onPress(this.btnNewActivity)}
						>
							<TextView style={{ fontSize: 18, color: '#ffffff', fontWeight: '600' }}>保存</TextView>
						</TouchableOpacity>
					</View>
				</ScrollView>
				{
					this.state.showPathwayLine ?
						<PopupWindow visible={this.state.showPathwayLine} mOpacity={1}
							backgroundColor="#40404030">
							<View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
								<DropDownMenu callback={this.showPathLineOff} mText={['到店商品', '物流商品']} timeOut={300}>
								</DropDownMenu>
							</View>
						</PopupWindow> : null
				}
			</View>
		);
	}

	render() {
		return (
			<MultiView status={this.state.status} renderContentView={this.renderContentView} />
		)
	}

	// 7.7 设置核销时间
	/*
	* this.bIsSelf_Sell 是true 说明，要不是自卖，要不就是厂家代理了自己的货源
	* */
	changeAffidavitTimer = () => {
		const { pathway, autoFinishTime } = this.state

		if (pathway !== 0 || this.data && this.data.product && this.data.product.typeCode === 'logistics') return

		// console.log('商品详情：', this.data)

		return (
			<React.Fragment>
				<ChangeAffidavitTimerComponent
					{...{
						getValue: (content) => {
							this.setState({
								autoFinishTime: content
							})
						}, initValue: autoFinishTime,
						isAbleInput: this.bIsSelf_Sell && this.data.product.typeCode !== 'logistics'
					}}
				/>
			</React.Fragment>
		)
	}

	// 9. 运费模版
	freightTemplateView = () => {
		const { logisticstempleData } = this.state
		return (
			<View>
				<View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
				<TouchableOpacity style={[styles.middle, styles.line, {
					height: Display.w1(45),
					paddingLeft: Display.w1(15),
					paddingRight: Display.w1(15)
				}]}
					onPress={press.onPress(() => {
						this.openView('FreightList', {
							itemOnPress: this.selectLogisticstemple,
							merchantData: this.state.merchantData
						})
					})}
				>
					<TextView style={{ fontSize: 16, color: '#ff130b' }}>选择运费模板</TextView>
					{
						!logisticstempleData.code ?
							<TextView
								style={{
									fontSize: 12,
									color: '#a0a0a0',
									width: Display.w1(235),
									marginLeft: Display.w1(5),
									textAlign: 'right'
								}}>默认包邮</TextView> :
							<TouchableOpacity style={{ marginLeft: Display.w1(10) }}
								onPress={press.onPress(this.selectLogisticstemple, null)}>
								<TextView style={{ fontSize: 14, color: '#ff130b' }}
									ellipsizeMode={"tail"}>（删除）</TextView>
							</TouchableOpacity>
					}
					<View style={styles.flex} />
					{
						logisticstempleData ?
							<TextView
								style={{
									fontSize: 14,
									color: '#323232',
									textAlign: 'right',
									width: Display.w1(150),
									marginRight: Display.w1(15)
								}} ellipsizeMode={"tail"} numberOfLines={1}>{logisticstempleData.name}
							</TextView>
							: null
					}
					<ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'} />
				</TouchableOpacity>
			</View>
		)
	}
	selectLogisticstemple = (data) => {
		const { logisticstempleData } = this.state
		if (!data) {
			this.weightString = ''
			this.weightUnitString = ''
			for (var i = 0; i < this.state.skuArr.length; i++) {
				if (this.state.skuArr[i].weight) {
					this.state.skuArr[i].weight = null
				}
			}
			this.setState({ logisticstempleData: {}, weight: '' })
			return
		}
		if (data.chargeType == 1) {
			this.weightString = '重量'
			this.weightUnitString = '份/kg'
		} else if (data.chargeType == 2) {
			this.weightString = '件数'
			this.weightUnitString = '件'
		}

		if (logisticstempleData && logisticstempleData.code !== data.code) {
			if (data.chargeType == 2) {
				for (var i = 0; i < this.state.skuArr.length; i++) {
					this.state.skuArr[i].weight = '1'
				}
				this.setState({ weight: '1' })
			} else if (data.chargeType == 1) {
				for (var i = 0; i < this.state.skuArr.length; i++) {
					this.state.skuArr[i].weight = null
				}
				this.setState({ weight: '' })
			}
		}
		this.setState({ logisticstempleData: data }, () => {
			if (this.weightSpecRef) {
				this.weightSpecRef.setFocus();
			}
		});
		// 物流模板中的包邮区域列表（省） 当代理商选择到店商品时，需要代理商填收货地址，收货地址中的省份code在包邮区域列表中（freeShippAreaList）则可以发活动，反之不能发活动
		// 旧数据没有物流模板的都是包邮，可以发活动
		api.logisics_detail_info(data.code,
			(status, resultCode, message, data) => {
				if (data) {
					this.setState({ freeShippAreaList: data.freeShippAreaList });
				}
			},
			(status, resultCode, message, data) => {
				this.setState({ logisticstempleData: null, weight: '', freeShippAreaList: [] });
				Toast.show('获取物流模板信息失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
			},
		);
	}
	// 10. 支持退款
	refundView = () => {
		return (
			<View>
				<View style={[styles.middle, styles.line, pageStyles.tagBox]}>
					<TextView style={{ fontSize: 16, color: '#323232' }}>支持退款</TextView>
					<View style={styles.flex} />
					<NoOrOff data={this.state.switchSalesReturn} />
					<MySwtich
						checkedColor={global_mainColor.mainColor}
						unCheckColor={'#c7c7c7'}
						buttonWidth={Display.w1(48)}
						buttonHeight={Display.w1(14) * 2}
						borderRadius={Display.w1(14)}
						borderWidth={0}
						marginLeft={5}
						state={this.state.switchSalesReturn}
						isCanTouch={!!this.state.initSwitchSalesReturn}
						onCheckChangeListener={(isCheck) => {
							if (!this.state.initSwitchSalesReturn) {
								return
							}
							if (isCheck) {
								this.setState({ switchSalesReturn: 1 });
							} else {
								this.setState({ switchSalesReturn: 0 });
							}
						}}
					/>
				</View>
				<View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
			</View>
		)
	}
	// data active
	verifyEmpty = () => {

	}
	verifyAbleFinitshTime = (data) => {
		if (this.data && this.data.product && this.data.product.typeCode === 'logistics' && this.data.addressType === 'merchant') {
			return true
		}
		let s = ableFinitshTime(data)
		if (!s) {
			return false
		}
		return true
	}
	btnNewActivity = async () => {
		if (!this.data || (this.data && !this.data.product)) {
			return
		}

		if (this.state.pathway == 0) {
			let s = this.verifyAbleFinitshTime(this.state.autoFinishTime)
			if (!s) return
		}

		if (this.state.tagCode.length == 0) {
			Toast.show('未获取到商品分类，请选择', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
			return
		}
		if (this.state.title.length == 0) {
			Toast.show('请填写商品标题', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
			return
		}
		if (this.state.title.length > 50) {
			Toast.show('商品标题的长度不能超过50个字', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
			return
		}
		if (this.state.title.length > 0 && util.isEmojiCharacter(this.state.title)) {
			Toast.show('商品标题不能包含表情符', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
			return
		}
		if (this.state.description.length > 0 && util.isEmojiCharacter(this.state.description)) {
			Toast.show('内容详情不能包含表情符', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
			return
		}
		let pictureList = []

		for (var i = 0; i < this.state.pictureList.length; i++) {
			if (this.state.pictureList[i].length > 0) {
				pictureList.push(this.state.pictureList[i]);
			}
		}
		if (pictureList.length == 0) {
			Toast.show('请上传商品轮播图', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
			return;
		}

		if (this.state.videoList.length > 0 && !util.isVideo(this.state.videoList[0])) {
			Toast.show('商品视频不能为图片', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
			return;
		}
		if (this.state.videoList.length > 0) {
			pictureList.push(this.state.videoList[0]);
		}

		if (this.state.detailPictureList.length == 0) {
			Toast.show('请上传商品详情图', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
			return;
		}

		// 定金玩法活动时间不能修改
		if (this.data.product.typeCode !== 'deposit') {
			if (!this.state.endTime) {
				this.setState({ warnShowIndex: 'endTime' });
				Toast.show('请设置截止时间', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
				return;
			}
			if (this.state.endTime) {
				var endTime = new Date(this.state.endTime).getTime();
				var curTime = new Date().getTime();
				if (curTime >= endTime) {
					this.setState({ warnShowIndex: 'endTime' });
					Toast.show('截止时间必须大于当前时间', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
					return;
				}
			}
		}

		if (!this.checkDiscountPrice()) {
			return;
		}

		var fileUrls = { illustration: pictureList, longPicture: this.state.detailPictureList };

		var startTime = util.format(this.data.startTime, "YYYY-MM-DD HH:mm") + ":00";
		var endTime = util.format(new Date(this.state.endTime), "YYYY-MM-DD HH:mm") + ":00";
		// 定金玩法不能修改活动时间
		if (this.data.product.typeCode == 'deposit') {
			endTime = util.format(new Date(this.data.product.endTime), "YYYY-MM-DD HH:mm") + ":00";
		}

		let skuArr = []
		for (let i = 0; i < this.state.skuArr.length; i++) {

			let item = {
				price: this.state.skuArr[i].price,
				stock: this.state.skuArr[i].stock,
				properties: this.state.skuArr[i].properties,
				url: this.state.skuArr[i].url,
				referencePrice: this.state.skuArr[i].referencePrice ? this.state.skuArr[i].referencePrice : '0'
			}
			if (this.activityType == 'inreward') {
				item.bonus = this.state.skuArr[i].bonus
				item.managerBonus = this.state.skuArr[i].managerBonus
			}
			// 全民赚佣
			if (this.activityType == 'universalRebate') {
				item.bonus = this.state.skuArr[i].bonus;
			}

			let checkData = JSON.parse(JSON.stringify(item));
			if (!this.checkSku(checkData)) {
				return;
			}

			if (this.state.switchDiscounts) {
				item.discountPrice = this.state.discountPrice;
			}

			// 运费模版相关
			if ((this.state.pathway == 1) && this.state.logisticstempleData) {
				if (this.state.logisticstempleData.chargeType == 1) {
					//提示重量没填
					if (!this.state.skuArr[i].weight || !('' + this.state.skuArr[i].weight).trim()) {
						Toast.show('请编辑规格，填写重量！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
						return;
					}
					item.weight = this.state.skuArr[i].weight ? util.kg2g(this.state.skuArr[i].weight) : '1'
				} else if (this.state.logisticstempleData.chargeType == 2) {
					item.weight = '1'
				}
			}
			if (this.state.skuArr[i].damagePrice) {
				item.damagePrice = this.state.skuArr[i].damagePrice
			}

			skuArr.push(item)
		}

		let addressStr = this.state.location.addr;
		// 收货地址参数数据
		let receiveAddressSubmitData = null;
		let addressData = null
		if (this.data.product.typeCode == 'logistics') {
			// 之前本来是下面 【【自卖到店商品（有bug） 代理到店】】的判断
		}
		// 自卖到店商品（有bug） 代理到店
		if ((this.bIsSelf_Sell && this.state.pathway == 0)) {
			var bFreeShipp = true;
			if (this.receiveAddressRdf) {
				addressData = this.receiveAddressRdf.backAddress();
				if (addressData) {
					addressStr = addressData.provinceName + addressData.cityName + addressData.areaName + addressData.street
					receiveAddressSubmitData = {
						provinceName: addressData.provinceName,
						provinceCode: addressData.provinceCode,
						cityName: addressData.cityName,
						cityCode: addressData.cityCode,
						areaName: addressData.areaName,
						areaCode: addressData.areaCode,
						street: addressData.street,
						phone: addressData.phone,
						linkman: addressData.linkman,
					};
				} else {
					Toast.show('未获取到提货地址，请先添加', {
						duration: Toast.durations.SHORT,
						position: Toast.positions.BOTTOM
					});
					return;
				}
			}
			//有物流模板的话，判断包不包邮
			if (this.logistictempCode) {
				if (this.receiveAddressRdf) {
					// var addressData = this.receiveAddressRdf.backAddress();
					if (this.receiveAddressRdf.backAddress()) {
						var provinceCode = this.receiveAddressRdf.backAddress().provinceCode;
						bFreeShipp = this.canFreeShippFromLogistictemp(provinceCode);
					}
				}
			}
			if (!bFreeShipp) {
				Toast.show('当前提货地址不包邮或不配送，无法发布到店商品', {
					duration: Toast.durations.SHORT,
					position: Toast.positions.BOTTOM
				});
				return;
			}
		}
		let paramsSkusPrice = []
		let paramsInfo = {
			eventCode: this.data.code,
			title: this.state.title,
			description: this.state.description,
			typeCode: this.activityType,
			tagName: this.state.tagName,
			tagCode: this.state.tagCode,
			fileJson: JSON.stringify(fileUrls),
			startTime: startTime,
			endTime: endTime,
			eventFileJson: JSON.stringify(fileUrls),
			productFileJson: JSON.stringify(fileUrls),
			// addressType: addressType,
			returnAble: this.state.switchSalesReturn // 新增
		}
		if (util.getTypeCodeType(this.data.product.typeCode) == 'EntityProduct') {
			const tempEntityParamsInfo = {
				address: addressStr,
				lng: (addressData && addressData.lng) || this.state.location.lng,
				lat: (addressData && addressData.lat) || this.state.location.lat,
				provinceName: this.data && this.data.provinceName,
				provinceCode: this.data && this.data.provinceCode,
				cityName: this.data && this.data.cityName,
				cityCode: this.data && this.data.cityCode,
				areaName: this.data && this.data.areaName,
				areaCode: this.data && this.data.areaCode,
				street: this.data && this.data.street,
				phone: this.data && this.data.phone,
				linkman: this.data && this.data.linkman,
			}
			paramsInfo = { ...paramsInfo, ...tempEntityParamsInfo }
		}
		// 收货地址参数
		if (util.getTypeCodeType(this.data.product.typeCode) == 'EntityProduct' && receiveAddressSubmitData !== null) {
			const {
				provinceName,
				provinceCode,
				cityName,
				cityCode,
				areaName,
				areaCode,
				street,
				phone,
				linkman
			} = receiveAddressSubmitData
			const addressParams = {
				addressStr: addressStr,
				lng: (addressData && addressData.lng) || this.state.location.lng,
				lat: (addressData && addressData.lat) || this.state.location.lat,
				merchantCode: api.d.user.merchantCode,
			}
			const tempParamsInfo = {
				provinceName,
				provinceCode,
				cityName,
				cityCode,
				areaName,
				areaCode,
				street,
				phone,
				linkman,
			}
			paramsInfo = { ...paramsInfo, ...tempParamsInfo }
			const merchantAddrParams = { ...addressParams, ...tempParamsInfo }

			api.merchant_address_save(merchantAddrParams)
		}
		// 分类参数
		if (this.state.categoryList && this.state.categoryList.length > 0) {
			var categoryCodes = [];
			for (var i = 0; i < this.state.categoryList.length; i++) {
				categoryCodes.push(this.state.categoryList[i].code);
			}
			paramsInfo.categoryCodes = JSON.stringify(categoryCodes);
		}
		let productSkus = []
		let eventSkus = []
		let toastText = '价格出错'
		for (let i = 0; i < skuArr.length; i++) {
			let item = { price: util.yuan2fen(skuArr[i].price), url: skuArr[i].url, properties: skuArr[i].properties }
			let PriceItem = { price: util.yuan2fen(skuArr[i].price), properties: skuArr[i].properties }
			let eventCodeItem = {
				price: util.yuan2fen(skuArr[i].price),
				url: skuArr[i].url,
				properties: skuArr[i].properties
			}
			// 优惠金额
			if (this.state.switchDiscounts) {
				item.discountPrice = util.yuan2fen(skuArr[i].discountPrice)
				eventCodeItem.discountPrice = util.yuan2fen(skuArr[i].discountPrice)
				PriceItem.price = PriceItem.price - Number(util.yuan2fen(Number(skuArr[i].discountPrice)))
			}
			// 违约金
			if (skuArr[i].damagePrice) {
				eventCodeItem.damagePrice = util.yuan2fen(skuArr[i].damagePrice)
				PriceItem.damagePrice = util.yuan2fen(skuArr[i].damagePrice)
			}
			// 参考价
			if (skuArr[i].referencePrice) {
				eventCodeItem.referencePrice = util.yuan2fen(skuArr[i].referencePrice)
				PriceItem.referencePrice = util.yuan2fen(Number(skuArr[i].referencePrice))
			}
			// 全民-名片
			if (this.activityType == 'universalRebate') {
				item.bonus = util.yuan2fen(skuArr[i].bonus)
				eventCodeItem.bonus = util.yuan2fen(skuArr[i].bonus)
				PriceItem.price = PriceItem.price - Number(util.yuan2fen(skuArr[i].bonus))
				toastText = this.state.isSelfSell ? '零售价必须大于全民赚佣金额！' : '零售价必须大于全民赚佣金额和出厂价之和！'
			}
			if (this.activityType == 'inreward') {
				item.bonus = util.yuan2fen(skuArr[i].bonus)
				item.managerBonus = util.yuan2fen(skuArr[i].managerBonus)
				eventCodeItem.bonus = util.yuan2fen(skuArr[i].bonus)
				eventCodeItem.managerBonus = util.yuan2fen(skuArr[i].managerBonus)
				PriceItem.price = PriceItem.price - Number(util.yuan2fen(Number(skuArr[i].bonus) + Number(skuArr[i].managerBonus)))
				toastText = this.state.isSelfSell ? '零售价必须大于两种合伙人提成相加' : '零售价必须大于两种合伙人提成+出厂价！'
			}
			// isSelfSell
			if (PriceItem.price - Number(util.yuan2fen(this.state.skuArr[i].channelPrice)) < 0 && !this.state.isSelfSell) {
				Toast.show(toastText, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
				return
			} else if (PriceItem.price < 0) {
				Toast.show(toastText, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
				return
			}

			paramsSkusPrice.push(item)
			productSkus.push(PriceItem)
			eventSkus.push(eventCodeItem)
		}

		let paramsPrice = { eventCode: this.data.code, skus: JSON.stringify(paramsSkusPrice) }
		// 修改出厂价的东西
		let paramsAgentPrice = {
			eventCode: this.data.code,
			productSkus: JSON.stringify(productSkus),
			eventSkus: JSON.stringify(eventSkus)
		}
		console.log(JSON.stringify(paramsAgentPrice))
		this.apiUpdateLogisticTemp(skuArr)
		this.setState({ status: 'loading' })
		// 修改货源出厂价 -> 修改商品的基本信息和修改商品的sku是不同的接口的 returnAble returnAble  getProductInfo
		const { sourceType } = this.state
		if (this.state.pathway === 0) {
			paramsInfo.autoFinishTime = Number(this.state.autoFinishTime)
		}

		const resUpdate = await service.updateProductInfo(paramsInfo)

		if (resUpdate && resUpdate.success) {
			let activePriceType = 'updatePriceEventProduct'
			let newParamsPrice = sourceType === 'self_sell' ? paramsAgentPrice : paramsPrice
			console.log("sourceType"+sourceType)
			switch (this.activityType) {
				case 'original':
					activePriceType = sourceType === 'self_sell' ? 'updatePriceEventProduct' : 'originalEventUpdatePrice'
					break
				case 'universalRebate':
					activePriceType = sourceType === 'self_sell' ? 'rebateEventUpdatePriceSecond' : 'rebateEventUpdatePrice'
					break
				case 'inreward':
					activePriceType = sourceType === 'self_sell' ? 'internalRewardUpdatePriceSecond' : 'internalRewardUpdatePrice'
					break
				default:
					break
			}
			api[activePriceType](newParamsPrice, this.activityUpdateSuccess, this.activityUpdateError)
		} else {
			if (resUpdate) {
				const { status, resultCode, message, data, success } = resUpdate;
				this.activityUpdateError(status, resultCode, message, data)
			}
			this.setState({ status: 'content' })
		}
	}
	apiUpdateLogisticTemp = (skuArr) => {

		let skuArray = [];
		for(var i = 0 ;i<skuArr.length;i++){
			skuArray.push({
				stock: skuArr[i].stock,
				properties: skuArr[i].properties,
				weight: skuArr[i].weight,
				url: skuArr[i].url,
                name: skuArr[i].name,
			});
		}
		let paramsLogisticTemp = {
			productCode: this.data.product.code,
			logistictempCode: this.state.logisticstempleData.code,
			skus: JSON.stringify(skuArray)
		}
		console.log('这次更改了运费模版参数：', JSON.stringify(skuArray))
		api.updateLogisticTemp(paramsLogisticTemp,
			(status, resultCode, message, data) => {
                console.log(message)
			},
			(status, resultCode, message, data) => {
                console.log(message)
			})
	}
	activityUpdateSuccess = (status, resultCode, message, data) => {
		DeviceEventEmitter.emit('ActivityEditSuccess')
		this.setState({ status: 'content' })
		Toast.show('编辑成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
		this.exitView();
	}

	activityUpdateError = (status, resultCode, message, data) => {
		this.setState({ status: 'content' })
		Toast.show('编辑商品失败 ' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
	}
	// 还原库存图片
	resetPicture = () => {
		if (this.data && this.data.product) {
			var fileJson = this.data.product.fileJson
			var pictureList = []
			var detailPictureList = []
			if (fileJson && fileJson.length > 0) {
				var file = null;
				try {
					file = JSON.parse(fileJson)
					pictureList = file.illustration;
					detailPictureList = file.longPicture
				} catch (e) {
				}
			}
			var video = null;
			var videos = [];
			if (pictureList.length > 0 && util.isVideo(pictureList[pictureList.length - 1])) {
				video = pictureList[pictureList.length - 1]
				pictureList.splice(pictureList.length - 1, 1)
				videos.push(video);
			}
			this.setState({ pictureList: pictureList, videoList: videos, detailPictureList: detailPictureList })
		}
	}
}

export default ActivityEdit
