'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';

import {
  View, Image, TouchableOpacity, Platform, FlatList,
} from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import styles from "../../core/styles"
import NavView from '../../core/NavView'
import api from '../../core/api'
import Display from "../../core/Display"
import TextView from "../../component/TextView"
import * as press from "../../core/press"
import * as util from "../../core/util"
import MerchantDragonListItem from "../../MerchantDragonListItem"
import constant from "../../core/constant"
import StatusBar from "../../component/StatusBar"
import StatusBarAndroid from "../../component/StatusBarAndroid"
import TextInput from "../../component/textinput"
import IndustryConstant from "../../industry/IndustryConstant"
import storage from "../../core/storage"
import MainProductHomeAds from "../../MainProductHomeAds"

import ShareModule from "../../component/shareModule"
import {getRemendCode} from './apis'
import ZSList from "../../component/ZSList";

// 企业接龙列表
class Recommend extends NavView {

  constructor(props) {
    super(props)

    this.typeCode = null;
    if (this.props.navigation.state.params && this.props.navigation.state.params.typeCode) {
      this.typeCode = this.props.navigation.state.params.typeCode;
    }
    this.tagCode = IndustryConstant.ROOT_TAG;
    if (this.props.navigation.state.params && this.props.navigation.state.params.tagCode) {
      this.tagCode = this.props.navigation.state.params.tagCode;
    }
    this.search = null;
    if (this.props.navigation.state.params && this.props.navigation.state.params.search) {
      this.search = this.props.navigation.state.params.search;
    }
    this.typeName = null;
    if (this.props.navigation.state.params && this.props.navigation.state.params.typeName) {
      this.typeName = this.props.navigation.state.params.typeName;
    }
    this.apple_event_hidden = 1;
    if (this.props.navigation.state.params && this.props.navigation.state.params.apple_event_hidden) {
      this.apple_event_hidden = this.props.navigation.state.params.apple_event_hidden;
    }

    // 推荐类型
    this.recommendType = 'default'
    this.recommendTitle = IndustryConstant.APP_SHORT_NAME + '推荐'
    if (this.props.navigation.state.params && this.props.navigation.state.params.recommendData) {
      let data = this.props.navigation.state.params.recommendData;
      try {
        let d = JSON.parse(data);
        if (d.title) {
          this.recommendTitle = d.title;
        }
        if (d.recommend) {
          this.recommendType = d.recommend;
        }
      } catch (e) {
      }
    }
    var typeCode = null;
    if (this.typeCode) {
      typeCode = [this.typeCode]
    }
    if (this.search) {
      typeCode = this.typeCode;
    }

    this.state = {
      selectTagIndex: 0,
      list: [],
      sortType: 'time', //distance/time
      productTypeCode: null,
      productTypeTag: 0,
      tagCodes: [],
      typeCode: typeCode ? typeCode : null,
      isEmptyList: false,
      topHeight: Display.w1(150),
      search: this.search ? this.search : '',
      bannerHeight: Display.w1(152),
      currentMerchantCode: '', // 长疮CODE
      categoryCode: null,
      bgColor: "#3e7dd6",
      linearColor: "#3e7dd6",
      linearColorSeCond: "#3e7dd6",
      isOtherCount: 0, // 是否显示其他
      headHeight: -1
    }
    this.pageIndex = 1;
    this.pageLimit = 30;
    this.more = true;
    this.isLoadMore = false;
    this.isRefreshing = false;
    this.screenH = constant.WINDOW.height;
    // 加载缓存，按分类加载
    storage.getItem(
      "productList",
      (error, str) => {
        let data = null
        try {
          if (str) {
            data = JSON.parse(str)
            this.setState({list: data})
          }
        } catch (e) {
        }
      }
    );
  }

  componentDidMount() {
    this.apiGetMerchantCode()
  }

  // 先拿本地数据
  loadLocalDragonList = () => {
    var arr = api.d.merchantDragonList
    if (arr) {
      this.setState({list: arr})
    }
  }
  save = (error) => {
    var tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [];
    var list = [];
    list.push({code: null, name: '全部'});

    var selectTagIndex = 0;
    for (var i = 0; i < tagList.length; i++) {
      if (tagList[i].code != "official") {
        if (tagList[i].code == this.tagCode) {
          selectTagIndex = i + 1;
        }
        list.push({code: tagList[i].code, name: tagList[i].name});
      }
    }
    this.setState({tagCodes: list, selectTagIndex: selectTagIndex, status: 'content'});
  }

  apiGetMerchantCode = () => {
    getRemendCode({variable: 'recommend.merchant.code'}, (status, resultCode, message, data) => {
      if (data) {
        this.setState({
          currentMerchantCode: data
        })
        api.eventType_eventTypeListget({
          countEvent: 1,
          excludeEmpty: 1,
          statuses: "[1]",
          storeCode: data,
          typeCodes: JSON.stringify(['original', 'universalRebate', 'inreward']),
        }, (status, resultCode, message, data) => {
          if (data) {
            // let tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : []
            let list = [];
            list.push({code: null, name: '全部'})
            let selectTagIndex = 0;
            for (let i = 0; i < data.typeList.length; i++) {
              if (data.typeList[i].code != "official") {
                if (data.typeList[i].code == this.tagCode) {
                  selectTagIndex = i + 1;
                }
                list.push({code: data.typeList[i].code, name: data.typeList[i].name});
              }
            }
            if (data.otherCount > 0) {
              list.push({
                code: 0, name: '其他'
              })
            }
            this.setState({
              tagCodes: list,
              selectTagIndex: selectTagIndex,
              status: 'content',
              isOtherCount: data.otherCount
            }, () => {
              if (this.flatListList) {
                this.flatListList.scrollToOffset({y: 0, animated: true});
              }
              this.zsLitRed && this.zsLitRed.initRequestNetworkData()
            })
          }
        })
      }
    })
  }

  apiGetSelfGoodList = async (pageIndex) => {
    const params = {
      pageIndex: pageIndex,
      pageLimit: 20,
      merchantCode: this.state.currentMerchantCode,
      storeCode: this.state.currentMerchantCode,
      typeCodes: JSON.stringify(['original', 'universalRebate', 'inreward']),
      categoryCode: this.state.categoryCode,
      keyword: this.state.search,
    }

    if (this.state.productTypeCode == 'logistics') {
      params.addressType = 'user'
      params.productTypeCode = 'logistics'
    } else if (this.state.productTypeCode == 'service') {
      params.addressType = 'merchant'
      params.productTypeCodes = JSON.stringify(['logistics', 'service'])
    }
    params.excludedProductTypeCodes = JSON.stringify(['estate'])
    if (Platform.OS === "ios" && api.d.event_hidden == 1) {
      params.excludedProductTypeCodes = JSON.stringify(['virtual', 'estate'])
      params.hidden = 0
    }
    const _result = await api.eventFastHomePagePromise(params)

    if (this.tagCode) {
      for (var i = 0; i < this.state.tagCodes.length; i++) {
        if (this.state.tagCodes[i].code == this.tagCode) {
          if (this.tagTopList) {
            const scrollParams = {
              animated: true,
              index: i,
              viewPosition: 0,
            }
            this.tagTopList.scrollToIndex(scrollParams)
            this.tagCode = null
          }
        }
      }
    }
    this.setState({status: 'content'});
    return new Promise((resole, reject) => {
      let tempList = _result.list
      tempList.forEach((item, index) => {
        item.height = util.getDragonListItemHeight(item, true) + Display.w1(10)
      })
      // if(tempList.length === 1 && pageIndex === 1) { // 列表有可能为空的，这个时候就要去掉第一个添加了‘今日最新的数据’
      //   tempList = []
      // }
      resole(tempList)
    })
  }

  btnSortType = (typeStr) => {
    this.state.sortType = typeStr;
    this.setState({sortType: typeStr});
    this.zsLitRed.initRequestNetworkData()
    this.zsLitRed.scrollToTop()
  }
  dwSortType = (typeStr) => {
    this.setState({
      list: []
    })
    if (this.state.productTypeCode == null && this.state.productTypeTag == 0) {
      this.setState({productTypeCode: typeStr}, () => {
        this.zsLitRed.initRequestNetworkData()
      })
      this.state.productTypeTag = 1
    } else if (this.state.productTypeCode == typeStr && this.state.productTypeTag == 1) {
      this.setState({productTypeCode: null}, () => {
        this.zsLitRed.initRequestNetworkData()
      })
      this.state.productTypeTag = 0
    } else if (this.state.productTypeCode != typeStr) {
      this.setState({productTypeCode: typeStr}, () => {
        this.zsLitRed.initRequestNetworkData()
      })
      this.state.productTypeTag = 1
    }
    this.zsLitRed.scrollToTop()
  }
  btnSortTag = (index) => {
    let list = []
    // 刷新FlatList
    for (let i = 0; i < this.state.tagCodes.length; i++) {
      list.push({
        code: this.state.tagCodes[i].code,
        name: this.state.tagCodes[i].name,
        categoryCode: this.state.tagCodes[i].code
      })
    }
    this.setState({selectTagIndex: index, tagCodes: list});

    if (this.tagTopList) {
      let params = {}
      params.animated = true
      params.index = index
      params.viewPosition = 0
      this.tagTopList.scrollToIndex(params)
    }
    if (this.typeCode === 'recommend') {
      this.pageIndex = 1
      this.setState({
        categoryCode: this.state.tagCodes[index].code,

      }, () => {
        this.zsLitRed.initRequestNetworkData()
        this.zsLitRed.scrollToTop()
      })
    }
  }

  _keyExtractor = (item, index) => {
    if (item && item.code) {
      return 'code' + item.code + "index" + index;
    } else {
      return "index" + index;
    }
  }

  onPressShare = (data) => {
    this.productData = data;
    this.setState({shareShow: true});
  }

  _onLayout = (e) => {
    let {x, y, width, height} = e.nativeEvent.layout;
    //this.topHeight = height;
    this.setState({topHeight: height});
  }
  _onContainLayout = (e) => {
    let {x, y, width, height} = e.nativeEvent.layout;
    this.screenH = height;
  }
// 1.分类列表
  flatListItem = (data) => {
    if (data) {
      var item = data.item;
      var marginLeft = data.index == 0 ? Display.w1(7.5) : Display.w1(10);
      if (data.index == this.state.selectTagIndex) {
        return <TouchableOpacity
          style={[styles.centerView, {paddingLeft: marginLeft, paddingRight: Display.w1(10), height: Display.w1(36)}]}
          onPress={press.onPress(this.btnSortTag, data.index)}>
          <TextView style={{fontSize: 14, color: global_mainColor.mainColor}}>{item.name}</TextView>
          <View style={[styles.absolute, {
            bottom: 0,
            width: Display.w1(20),
            height: Display.w1(4),
            borderRadius: 5,
            backgroundColor: global_mainColor.mainColor
          }]}/>
        </TouchableOpacity>
      } else {
        return <TouchableOpacity
          style={[styles.center, {paddingLeft: marginLeft, paddingRight: Display.w1(10), height: Display.w1(36)}]}
          onPress={press.onPress(this.btnSortTag, data.index)}>
          <TextView style={{fontSize: 14, color: '#37424D'}}>{item.name}</TextView>
        </TouchableOpacity>
      }
    }
  }
  // 2. 商品列表
  eventItem = (data, index) => {
    // if (index === 0) {
    //   return <View
    //     style={[styles.centerView,
    //     {width: Display.w1(168),
    //       paddingVertical: Display.w1(16), borderRadius: Display.w1(8), backgroundColor: '#ffffff'}]}>
    //     <TextView style={{color: global_mainColor.textBlack}}>
    //       最新商品
    //     </TextView>
    //   </View>
    // }
    //const listData = this.zsLitRed ? this.zsLitRed.getData():[data];
    return <View style={[styles.centerView, styles.flex]}>
      <MerchantDragonListItem index={index} productMerchantCode={this.state.currentMerchantCode} data={data} onPressShare={this.onPressShare}
                              apple_event_hidden={this.apple_event_hidden} isWaterfallList={true}/>
    </View>
  }
  _onHeadLayout = (e) => {
    let {x, y, width, height} = e.nativeEvent.layout;
    this.HeadHeight = height
  }
  _onBannerLayout = (e) => {
    let {x, y, width, height} = e.nativeEvent.layout;
    this.bannerHeight = height
  }
  isRedmondBgView = () => {
    return (
      <View style={[styles.absolute, {width: constant.WINDOW.width, height: Display.w1(88), top: 0}]}>
        <Image style={{width: constant.WINDOW.width, height: Display.w1(88)}}
               source={require('./images/topBg.png')}></Image>
      </View>
    )
  }
  searchVIew = () => {
    return (
      <LinearGradient
        colors={[this.state.bgColor, this.state.linearColor]}
        onLayout={this._onHeadLayout}
      >
        <StatusBar/>
        <StatusBarAndroid isWhite={true}/>
        {this.isRedmondBgView()}
        <View style={[styles.editLine, {height: Display.w1(44)}]}>
          <TouchableOpacity
            onPress={() => {
              this.exitView()
            }}
            style={[styles.line, styles.middle, {
              paddingHorizontal: Display.w1(16),
              height: '100%',
            }]}>
            <Image style={{tintColor: "#ffffff", width: Display.w1(10), height: Display.w1(16)}}
                   source={require("../../img/merchant/back.png")}></Image>
          </TouchableOpacity>
          <View style={[styles.editLine, {
            height: Display.w1(32),
            width: Display.w1(271),
            borderRadius: 16,
            backgroundColor: '#F6F6F665',
            paddingHorizontal: Display.w1(12)
          }]}>
            <Image style={{width: Display.w1(16), height: Display.w1(16), tintColor: '#fff'}}
                   source={require('../../img/icon/search.png')}/>
            {/*<TextView style={{fontSize:11, color:'#fff', marginLeft:Display.w1(5)}}>搜索企业</TextView>*/}
            <TextInput
              onChangeText={(content) => {
                if (content == "" && this.state.search != "") {
                  this.setState({search: content}, () => {
                    this.zsLitRed.initRequestNetworkData()
                  });
                } else {
                  this.setState({search: content});
                }
              }}
              placeholder={'搜索商品...'}
              placeholderTextColor={'#fff'}
              underlineColor="transparent"
              value={this.state.search}
              returnKeyType='search'
              onSubmitEditing={(event) => {
                this.zsLitRed.initRequestNetworkData()
              }}
              style={[{
                fontSize: 12,
                color: '#fff',
                width: Display.w1(180),
                marginLeft: Display.w1(5),
                height: Display.w1(40),
              }]}/>
          </View>
          <TouchableOpacity style={[styles.centerView, {height: Display.w1(32), paddingHorizontal: Display.w1(16)}]}
                            onPress={press.onPress(() => {
                              this.zsLitRed.initRequestNetworkData()
                            })}
          >
            <TextView style={{fontSize: 12, color: '#fff', fontWeight: '500'}}>搜索</TextView>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    )
  }
  BannerView = () => {
    return (
      <View onLayout={this._onBannerLayout}>
        <MainProductHomeAds
          environmentType={'redmond'}
          changeColor={this.changeColor}/>
      </View>
    )
  }
  changeColor = (color, data) => {
    this.setState({
      bgColor: color,
      linearColor: (data && data[0]) || '#3e7dd6',
      linearColorSeCond: (data && data[1]) || '#3e7dd6'
    })
  }

  cataryView = () => {
    let typeColor = "#808080";
    return (
      <View onLayout={this._onLayout}>
        <View style={[styles.centerView, styles.line, {
          height: Display.w1(40),
          backgroundColor: 'white',
          width: constant.WINDOW.width,
        }]}>
          <FlatList
            ref={scrollView => this.tagTopList = scrollView}
            renderItem={this.flatListItem}
            data={this.state.tagCodes}
            keyExtractor={this._keyExtractor}
            removeClippedSubviews={true}
            scrollEventThrottle={50}
            horizontal={true}
            showsHorizontalScrollIndicator={false}
          />
          <TouchableOpacity
            activeOpacity={1}
            style={{paddingVertical: Display.w1(10)}}
            onPress={press.onPress(this.openAllTypes)}>
            <Image style={{
              width: Display.w1(13),
              height: Display.w1(13),
              marginRight: Display.w1(16),
              marginLeft: Display.w1(16),
              tintColor: '#37424D'
            }}
                   source={require('../../img/icon/allType.png')}/>
          </TouchableOpacity>
        </View>
        <View
          style={[styles.line, styles.middle, {
            backgroundColor: global_mainColor.backgroundColor
          }]}>
          <TouchableOpacity style={{
            paddingLeft: Display.w1(16),
            paddingTop: Display.w1(16),
            paddingBottom: Display.w1(12),
          }}
                            onPress={press.onPress(this.dwSortType, 'logistics')}>
            <TextView style={{
              fontSize: this.state.productTypeCode == 'logistics' ? 14 : 12,
              color: this.state.productTypeCode == 'logistics' ? '#000000' : typeColor
            }}>物流商品</TextView>
          </TouchableOpacity>
          <TouchableOpacity style={{
            paddingLeft: Display.w1(16),
            paddingTop: Display.w1(16),
            paddingBottom: Display.w1(12),
          }} onPress={press.onPress(this.dwSortType, 'service')}>
            <TextView style={{
              fontSize: this.state.productTypeCode == 'service' ? 14 : 12,
              color: this.state.productTypeCode == 'service' ? '#000000' : typeColor
            }}>到店商品</TextView>
          </TouchableOpacity>
        </View>
      </View>
    )
  }
  renderHeader = () => {
    return <React.Fragment>
      {this.BannerView()}
      {this.cataryView()}
    </React.Fragment>
  }

  render() {
    const title = this.productData &&  this.productData.title || "商品名称"
    const infoContent = this.productData && this.productData.description || "商品详情"
    let shareImg = '';
    if (this.productData && this.productData.fileJson) {
      try {
        let file = JSON.parse(this.productData.fileJson)
        shareImg = file.illustration[0]
      } catch (e) {
      }
    }

    return (
      <View onLayout={this._onContainLayout}
            style={[styles.container, {backgroundColor: global_mainColor.backgroundColor}]}>
        {this.searchVIew()}
        <ZSList
          ref={(ref) => this.zsLitRed = ref}
          type={'waterfallList'}
          renderHeader={this.renderHeader}
          renderItem={this.eventItem}
          requestNetworkData={this.apiGetSelfGoodList}
          shrinkHeight={this.bannerHeight}
          itemOfferLeft={Display.w1(12)}
        />
        {
          this.state.shareShow && this.productData && this.productData.merchant ?
            <ShareModule
              titleString={title}
              descriptionString={infoContent}
              imgUrl={shareImg}
              isShow={this.state.shareShow}
              type={'shopProduct'}
              data={this.productData}
              bottomArray={['海报', '微信', '朋友圈', '链接']}
              eventCode={this.productData.code}
              activityType={this.productData.typeCode}
              userId={this.productData.merchant.userId}
              merchantCode={this.productData.merchant.code}
              cancle={() => this.setState({shareShow: false})}/> : null
        }
      </View>
    )
  }

  openAllTypes = () => {
    getRemendCode({variable: 'recommend.merchant.code'}, (status, resultCode, message, data) => {
      if (data) {
        this.navCategorySelect(data)
      }
    })

  }
  navCategorySelect = (code) => {
    let params = {
      storeCode: code,
      countEvent: 1,
      excludeEmpty: 1,
      statuses: JSON.stringify([1]),
      typeCodes: JSON.stringify(['original', 'universalRebate', 'inreward']),
    }
    this.openView('MerchantCardCategorySelectPage',
      {
        merchantCode: code,
        onPressItemFunc: this.changeEventType,
        bShowAllCategory: true,
        bShowNoneCategory: !!this.state.isOtherCount,
        eventTypeParams: params
      })
  }
  changeEventType = (e, data) => {
    let list = []
    // 刷新FlatList
    for (let i = 0; i < this.state.tagCodes.length; i++) {
      list.push({code: this.state.tagCodes[i].code, name: this.state.tagCodes[i].name})
    }
    this.setState({selectTagIndex: data.itemIndex, tagCodes: list, categoryCode: e}, () => {
      this.zsLitRed.initRequestNetworkData()
      this.zsLitRed.scrollToTop()
    })

    if (this.tagTopList) {
      try {
        if (data.code == 0) {
          this.tagTopList.scrollToEnd()
        } else {
          let params = {
            animated: true,
            index: data.itemIndex,
            viewPosition: 0
          }
          this.tagTopList.scrollToIndex(params)
        }
        this.flatListList.scrollToIndex({
          animated: true,
          index: 0,
          viewPosition: 0
        })
      } catch (e) {
        console.log('出错:', e)
      }

    }

  }
}

export default Recommend;
