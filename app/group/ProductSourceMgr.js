"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import { View, TouchableOpacity, DeviceEventEmitter, Image, FlatList, ScrollView, Dimensions, RefreshControl } from 'react-native';

import Toast from "react-native-root-toast";
import LinearGradient from 'react-native-linear-gradient';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import NavView from "../core/NavView";
import constant from "../core/constant";
import press from "../core/press";
import util from "../core/util";
import MerchantTypePermission from "../core/util/MerchantTypePermission";
import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import ButtonText from "../component/ButtonText";
import PopupWindow from "../component/PopupWindow";
import TitleBar from "../component/TitleBar";
import ProductSourceItem from "./ProductSourceItem";
import ProductSourceNew from "../channel/ChannelSourceManagement/ProductSourceNew";
import PopupTips from "../component/PopupTips";
//import AnalyticsUtil from "../AnalyticsUtil";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//仓储管理(也包含货源)
class ProductSourceMgr extends NavView {

  constructor(props) {
    super(props);

    //权限
    this.merchantData = null;
    var params = this.props.navigation.state.params;
    if (params && params.merchantData) {
      this.merchantData = params.merchantData;
    }

    this.permissionCode = null;
    var params = this.props.navigation.state.params;
    if (params && params.permissionCode) {
      this.permissionCode = params.permissionCode;
    }

    this.storeCode = null;
    if (api.d.user && api.d.user.merchantCode) {
      this.storeCode = api.d.user.merchantCode;
    }
    if (this.permissionCode) {
      this.storeCode = this.permissionCode;
    }

    this.state = {
      status: 'content',
      typeList: [],
      list: [],
      selectEditList: [],//选择list
      categoryCode: null,      //活动分组选择 null:全部，0:未分类
      merchantData: null,
      refresh: false,
      bIsEdit: false,
      bShowProductNewPop: 0,      //新建仓储
    }
    this.pageIndex = 1;
    this.pageLimit = 10;
    this.more = false;
    this.isLoadMore = false;
    this.isRefreshing = false;

    //控制只有一个更多按钮弹框
    this.refMap = {};
    this.refShowMore = null;
  }

  componentDidMount() {
    this.listenerUpgrade = DeviceEventEmitter.addListener('merchantUpgrade', this.reload);
    this.listenerProductUpdateAgent = DeviceEventEmitter.addListener('productUpdateAgent', this.reload);
    this.listenerProductSourceNew = DeviceEventEmitter.addListener('ProductSourceNew', this.reload);
    //this.setState({status:'loading'});
    this.loadProductTypeList();
    this.load();
  }
  componentWillUnmount() {
    this.listenerUpgrade.remove();
    this.listenerProductUpdateAgent.remove();
    this.listenerProductSourceNew.remove();
  }

  reload = () => {
    this.loadProductTypeList();
    this.load();
  }

  //分类列表
  loadProductTypeList = () => {
    if (api.d.user) {
      var params = {};
      params.storeCode = api.d.user.merchantCode;
      params.countProduct = 0;
      params.excludeEmpty = 1;
      params.statuses = JSON.stringify([1, 2, 4]);
      params.typeCodes = JSON.stringify(['logistics', 'service', 'deposit', 'virtual']);
      params.agency = 0;
      api.eventType_productTypeListget(params, this.loadProductTypeListSuccess, this.loadProductTypeListError);
    }
  }

  loadProductTypeListSuccess = (status, resultCode, message, data) => {
    if (data) {
      this.setState({ typeList: data.typeList });
    }
  }

  loadProductTypeListError = (status, resultCode, message, data) => {
    Toast.show('获取分类失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
  }

  load = () => {
    if (this.isRefreshing) {
      return;
    }

    this.pageIndex = 1;
    this.isRefreshing = true;
    if (api.d.user) {
      var params = {
        pageIndex: this.pageIndex,
        pageLimit: this.pageLimit,
        sourceTypes: JSON.stringify(['self_sell', 'agent']),
        storeCode: this.storeCode,
        statuses: JSON.stringify([1, 2, 4]),
      };
      if (this.state.categoryCode !== null) {
        params.categoryCode = this.state.categoryCode;
      }
      api.productStorePage(params, this.loadSuccess, this.loadError);
      //api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
      api.merchantInfo(this.storeCode, this.merchantInfoSuccess, this.merchantInfoError);
    }
    this.hideAllShowMore();
  }

  loadMore = () => {
    if (!this.more) {
      return;
    }
    if (this.isLoadMore) {
      return;
    }
    this.pageIndex = this.pageIndex + 1;
    this.isLoadMore = true;

    if (api.d.user) {
      var params = {
        pageIndex: this.pageIndex,
        pageLimit: this.pageLimit,
        sourceTypes: JSON.stringify(['self_sell', 'agent']),
        storeCode: this.storeCode,
        statuses: JSON.stringify([1, 2, 4]),
      };
      if (this.state.categoryCode !== null) {
        params.categoryCode = this.state.categoryCode;
      }
      api.productStorePage(params, this.loadSuccess, this.loadError);
    }
  }

  loadSuccess = (status, resultCode, message, data) => {
    if (data) {
      var list = [];
      if (data && data.list) {
        if (this.pageIndex <= 1) {
          list = data.list;
        } else if (data.list.length) {
          list = this.state.list;
          list = list.concat(data.list);
        }
      }
      var selectEditList = [];
      for (var i = 0; i < list.length; i++) {
        selectEditList.push(false);
      }

      // this.pageIndex = data.index;
      //this.pageLimit = data.limit;
      this.more = data.index < data.page;
      this.isRefreshing = false;
      this.isLoadMore = false;
      this.setState({ list: list, selectEditList: selectEditList, status: 'content' });
    } else {
      this.more = false;
      this.isRefreshing = false;
      this.isLoadMore = false;
      this.setState({ status: 'content' });
    }
  }

  loadError = (status, resultCode, message, data) => {
    this.more = false;
    this.isRefreshing = false;
    this.isLoadMore = false;
    this.setState({ status: 'content' });
    Toast.show('获取列表失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
  }
  merchantInfoSuccess = (status, resultCode, message, data) => {
    if (data) {
      this.setState({ merchantData: data });
    }
  }

  merchantInfoError = (status, resultCode, message, data) => {
  }

  ShowProductNewPop = () => {
    if (!this.state.bShowProductNewPop) {
      //操作埋点
      //AnalyticsUtil.eventCount('productMgr_add');
    }
    this.setState({ bShowProductNewPop: !this.state.bShowProductNewPop });
  }

  btnNewProductEntity = () => {
    this.openView('ProductSourceNew', { merchantData: this.state.merchantData, permissionCode: this.permissionCode });
  }

  btnNewProductVirtual = () => {
    this.openView('ProductSourceNewVirtual', { merchantData: this.state.merchantData, permissionCode: this.permissionCode });
  }

  //上拉刷新
  _onRefresh() {
    if (this.state.isLoadMore) {
      return;
    }
    this.load();
  }

  /**
   * scrollview滑动的时候
   * @private
   */
  _onScroll = (event) => {
    this.hideAllShowMore();
    if (this.isLoadMore || !this.more || this.isRefreshing) {
      return;
    }
    let y = event.nativeEvent.contentOffset.y;
    let height = event.nativeEvent.layoutMeasurement.height;
    let contentHeight = event.nativeEvent.contentSize.height;
    if (y + height >= contentHeight - 20) {
      this.loadMore();
    }
  }

  _keyExtractor = (item, index) => {
    if (item.id && item.modifiedTime) {
      return "id" + item.id + "time" + item.modifiedTime;
    } else {
      return "index" + index;
    }
  }

  delProductOnPress = (productCode) => {
    if (this.tip) {
      this.tip.show("删除仓储提示",
        "仓储相关的商品将会受到影响，请谨慎操作。",
        "取消",
        "确定",
        () => {
          this.delProduct(productCode);
        },
        () => {
          this.tip.close();
        });
    }
  }

  delProduct = (productCode) => {
    this.setState({ status: 'loading' });
    api.productCancel(productCode, this.delProductSuccess, this.delProductError);
  }

  delProductSuccess = (status, resultCode, message, data) => {
    Toast.show('删除仓储成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    this.setState({ status: 'content' });
    this.load();
  }

  delProductError = (status, resultCode, message, data) => {
    this.setState({ status: 'content' });
    Toast.show('删除仓储失败 ' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
  }

  productSetStatusOnPress = (productCode, productStatus) => {
    if (productStatus == 1) {
      this.setProductStatus(productCode, productStatus);
    } else if (this.tip && productStatus == 2) {
      this.tip.show("下架仓储提示",
        "下架仓储，仓储相关的商品将会受到影响，请谨慎操作。",
        "取消",
        "确定",
        () => {
          this.setProductStatus(productCode, productStatus);
        },
        () => {
          this.tip.close();
        });
    }
  }

  setProductStatus = (productCode, productStatus) => {
    this.setState({ status: 'loading' });
    var params = {
      productCode: productCode,
      status: productStatus,
    };
    api.setProductStatus(params,
      (status, resultCode, message, data) => {
        this.setProductStatusSuccess(status, resultCode, message, data, productStatus);
      },
      (status, resultCode, message, data) => {
        this.setProductStatusError(status, resultCode, message, data, productStatus);
      },
    );
  }

  setProductStatusSuccess = (status, resultCode, message, data, productStatus) => {
    if (productStatus == 2) {
      Toast.show('下架成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    } else {
      Toast.show('上架成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
    this.setState({ status: 'content' });
    this.load();
  };

  setProductStatusError = (status, resultCode, message, data, productStatus) => {
    if (productStatus == 2) {
      Toast.show('下架失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    } else {
      Toast.show('上架失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
    this.setState({ status: 'content' });
  }

  productEditOnPress = (data) => {
    if (this.tip) {
      this.tip.show("修改仓储提示",
        "修改出厂价或库存，仓储相关的商品将会受到影响，请谨慎操作。",
        "取消修改",
        "确定",
        () => {
          this.productEdit(data);
        },
        () => {
          this.tip.close();
        });
    }
  }

  productEdit = (data) => {
    if (data) {
      if (util.getTypeCodeType(data.typeCode) == 'EntityProduct') {
        this.openView('ProductEdit', { productData: data, sourceType: 'agent' });
      } else if (util.getTypeCodeType(data.typeCode) == 'VirtualProduct') {
        this.openView('ProductEditVirtual', { productData: data, sourceType: 'agent' });
      }
    }
  }

  btnEdit = () => {
    if (this.state.bIsEdit) {
      for (var i = 0; i < this.state.selectEditList.length; i++) {
        this.state.selectEditList[i] = false;
      }
    }
    this.setState({ bIsEdit: !this.state.bIsEdit });
  }

  btnSelectAll = () => {
    //是否已全选
    var slectedAll = true;
    for (var i = 0; i < this.state.selectEditList.length; i++) {
      if (!this.state.selectEditList[i]) {
        slectedAll = false;
        break;
      }
    }

    for (var i = 0; i < this.state.selectEditList.length; i++) {
      if (slectedAll) {
        this.state.selectEditList[i] = false;
      } else {
        this.state.selectEditList[i] = true;
      }
    }
    this.setState({ refresh: true });
  }

  btnDelSelect = () => {
    var productCodes = [];
    var num = 0;
    for (var i = 0; i < this.state.selectEditList.length; i++) {
      if (this.state.selectEditList[i] && this.state.list[i]) {
        productCodes.push(this.state.list[i].code);
        num++;
      }
    }
    var titleStr = "是否删除仓储(" + num + ")";

    if (num == 0) {
      Toast.show('请选择仓储', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
      return;
    }

    if (this.tip && num > 0) {
      this.tip.show(titleStr,
        "仓储相关的商品将会受到影响，请谨慎操作",
        "取消",
        "确定",
        () => {
          var codes = JSON.stringify(productCodes);
          api.productsSelectCancel(codes, this.delProductSuccess, this.delProductError);
          this.setState({ status: 'loading' });
        },
        () => {
          this.tip.close();
        });
    }
  }

  selectEidtItem = (index) => {
    if (this.state.selectEditList[index] !== undefined) {
      this.state.selectEditList[index] = !this.state.selectEditList[index];
      this.setState({ refresh: true });
    }
  }

  flatListItem = (data) => {
    if (data) {
      var item = data.item;
      let index = data.index;
      var slected = this.state.selectEditList[index];
      if (item) {
        return (
          <View style={{ marginTop: index > 0 ? Display.w1(12) : 0 }}>
            <ProductSourceItem merchantData={this.merchantData} permissionCode={this.permissionCode} data={item} slected={slected} itemType={'mgr'} onPressDel={this.delProductOnPress} onPressStatus={this.productSetStatusOnPress} onPressEdit={this.productEditOnPress}
              ref={(ref) => { this.refMap[index] = ref; }} bIsEdit={this.state.bIsEdit} onPressSelectEdit={() => { this.selectEidtItem(index); }}
              onPressShowMore={() => {
                this.showMore(index);
              }}
            />
          </View>
        );
      }
    }
  }

  showMore = (index) => {
    if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
      this.refShowMore.hideShowMore();
    }
    this.refShowMore = this.refMap[index];
  }

  changeProductType = (code) => {
    this.setState({ categoryCode: code }, () => {
      try {
        var index = 0;
        if (code === 0) {
          if (this.categoryScrollView) {
            this.categoryScrollView.scrollToEnd();
          }
        } else {
          for (var i = 0; i < this.state.typeList.length; i++) {
            if (code == this.state.typeList[i].code) {
              index = i + 1;
              break;
            }
          }
          if (this.categoryScrollView) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.categoryScrollView.scrollToIndex(params);
          }
        }
        this.load();
      } catch (e) {}

    });
  }

  openAllTypes = () => {
    if (api.d.user) {
      var params = {};
      params.storeCode = api.d.user.merchantCode;
      params.countProduct = 1;
      params.excludeEmpty = 1;
      params.statuses = JSON.stringify([1, 2, 4]);
      params.typeCodes = JSON.stringify(['logistics', 'service', 'deposit', 'virtual']);
      params.agency = 0;
      this.openView('MerchantCardCategorySelectPage', { merchantCode: api.d.user.merchantCode, onPressItemFunc: this.changeProductType, bShowAllCategory: true, bShowNoneCategory: true, productTypeParams: params })
    }
  }

  hideAllShowMore = () => {
    if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
      this.refShowMore.hideShowMore();
    }
    // for(var key in this.refMap) {
    //     if (this.refMap[key] && this.refMap[key].state && this.refMap[key].state.bShowMore) {
    //         this.refMap[key].hideShowMore();
    //     }
    // }
  }

  flatListCategoryItem = (data) => {
    var item = data.item;

    let bSelect = this.state.categoryCode === item.code;
    return (
      <TouchableOpacity style={[styles.centerView, {
        height: Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight: Display.w1(12), paddingLeft: Display.w1(10), paddingRight: Display.w1(10), borderRadius: 14,
        backgroundColor: bSelect ? global_mainColor.mainColor : "#ffffff",
      }]} onPress={press.onPress(this.changeProductType, item.code)}>
        <TextView style={{ fontSize: 12, color: bSelect ? "#ffffff" : "#202020" }} numberOfLines={1}>{item.name}</TextView>
      </TouchableOpacity>
    );
  }

  renderProductTypeScrollView = () => {
    var arr = [];
    arr.push({ name: '全部商品', code: null });

    for (var i = 0; i < this.state.typeList.length; i++) {
      let item = this.state.typeList[i];
      arr.push(item)
    }

    arr.push({ name: '未分类', code: 0 });

    return (
      <FlatList horizontal={true} showsHorizontalScrollIndicator={false} style={{ marginRight: Display.w1(36) }}
        renderItem={this.flatListCategoryItem}
        keyExtractor={(item, index) => {
          return "index" + index + 'code' + item.code;
        }}
        data={arr}
        ref={(ref) => {
          if (ref) {
            this.categoryScrollView = ref
          }
        }}
      />
    );
  }

  renderHeadrView = () => {
    var updateImg = null;
    if (this.state.merchantData && MerchantTypePermission.merchantCanUpgrade() && !this.permissionCode) {
      updateImg = <TouchableOpacity
        onPress={press.onPress(() => {
            util.merchantUpgradePage();
          //操作埋点
          //AnalyticsUtil.eventCount('productMgr_adv');
        })}>
        <Image style={{ width: Display.w1(375), height: Display.w1(85) }} source={require('../img/merchant/group/upgradeAD.png')} />
      </TouchableOpacity>
    }
    return (
      <View>
        {updateImg}
        {
          this.state.typeList.length > 0 ?
            <View style={{ marginLeft: Display.w1(16), marginRight: Display.w1(16), marginTop: Display.w1(13), marginBottom: Display.w1(12) }}>
              {this.renderProductTypeScrollView()}
              <TouchableOpacity style={[styles.absolute, { right: 0 }]} activeOpacity={1}
                onPress={press.onPress(this.openAllTypes)}
              >
                <LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[styles.bottom, styles.center, { height: Display.w1(28), width: Display.w1(56) }]}
                >
                  <Image style={{ width: Display.w1(20), height: Display.w1(20) }} source={require('../img/icon/allType.png')} />
                </LinearGradient>
              </TouchableOpacity>
            </View>
            : <View style={{ height: Display.w1(12) }} />
        }
      </View>

    )
  }

  renderContentView = () => {
    var str = this.isLoadMore ? "正在加载" : "点击加载更多"
    let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str} /></View> : <View style={{ height: Display.w1(20) }} />;

    var slectedAll = true;
    for (var i = 0; i < this.state.selectEditList.length; i++) {
      if (!this.state.selectEditList[i]) {
        slectedAll = false;
        break;
      }
    }

    return (
      <View style={{ flex: 1, backgroundColor: '#f6f7f8' }}>
        <FlatList
          renderItem={this.flatListItem}
          data={this.state.list}
          keyExtractor={this._keyExtractor}
          refreshControl={
            <RefreshControl
              refreshing={this.isRefreshing}
              onRefresh={this._onRefresh.bind(this)}
            />
          }
          ListEmptyComponent={
            this.state.status == 'content' ?
              <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} />
              : null
          }
          ListHeaderComponent={this.renderHeadrView}
          ListFooterComponent={more}
          onScroll={this._onScroll.bind(this)}
        />
        {
          this.state.bIsEdit ?
            <View style={[styles.line, styles.middle, { width: '100%', height: Display.w1(50), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
              <TouchableOpacity style={[styles.line, styles.middle]} onPress={this.btnSelectAll}>
                {
                  slectedAll ?
                    <Image source={require('../img/icon/select.png')} style={{ resizeMode: 'contain', width: Display.w1(18), height: Display.w1(18) }}></Image>
                    :
                    <Image source={require('../img/merchant/dotUnselect.png')} style={{ resizeMode: 'contain', width: Display.w1(18), height: Display.w1(18) }}></Image>
                }
                <TextView style={{ fontSize: 14, color: '#323232', marginLeft: Display.w1(5) }}>全选</TextView>
              </TouchableOpacity>
              <View style={{ flex: 1 }}></View>
              <TouchableOpacity style={[styles.centerView, { width: Display.w1(80), height: Display.w1(30), borderRadius: 4, borderWidth: 1, borderColor: '#a0a0a0' }]}
                onPress={press.onPress(this.btnDelSelect)}
              >
                <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>删除</TextView>
              </TouchableOpacity>
            </View>
            : null
            // <TouchableOpacity style={[styles.centerView, { width: '100%', height: Display.w1(44), backgroundColor: global_mainColor.mainColor }]}
            //   onPress={press.onPress(this.ShowProductNewPop)}
            // >
            //   <TextView style={{ fontSize: 18, color: '#ffffff', fontWeight: '600' }}>新增仓储</TextView>
            // </TouchableOpacity>
        }
        {
          this.state.bShowProductNewPop ?
            <PopupWindow visible={this.state.bShowProductNewPop} mOpacity={1} onClose={this.ShowProductNewPop}
              backgroundColor="#40404030">
              <View style={[styles.absolute, styles.line, {
                width: constant.WINDOW.width, height: Display.w1(150), backgroundColor: '#f4f4f4', bottom: 0,
                borderTopLeftRadius: 3,
                borderTopRightRadius: 3,
              }]}>
                <View style={[styles.flex, styles.centerView]}>
                  <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {
                    this.btnNewProductEntity();
                    this.ShowProductNewPop();
                  })}>
                    <Image style={{ width: Display.w1(44), height: Display.w1(44) }} source={require('../img/merchant/group/productNewE.png')} />
                    <TextView style={{ fontSize: 12, color: '#323232', marginTop: Display.w1(10) }}>实体货源</TextView>
                  </TouchableOpacity>
                </View>
                <View style={[styles.flex, styles.centerView]}>
                  <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {
                    this.btnNewProductVirtual();
                    this.ShowProductNewPop();
                  })}>
                    <Image style={{ width: Display.w1(44), height: Display.w1(44) }} source={require('../img/merchant/group/productNewV.png')} />
                    <TextView style={{ fontSize: 12, color: '#323232', marginTop: Display.w1(10) }}>虚拟货源</TextView>
                  </TouchableOpacity>
                </View>
              </View>
            </PopupWindow>
            : null
        }
        {/*仓储修改提示*/}
        <PopupTips ref={(ref) => { this.tip = ref; }} />
      </View>
    );
  }

  render() {
    var rightView = this.getPressView(this.state.bIsEdit ? '完成' : '管理', this.btnEdit);

    return (
      <View style={{ flex: 1 }}>
        <TitleBar leftView={this.getBackView()} titleView={'仓储管理'} rightView={rightView} />
        <MultiView status={this.state.status} renderContentView={this.renderContentView} />
      </View>
    );
  };
}

export default ProductSourceMgr;
