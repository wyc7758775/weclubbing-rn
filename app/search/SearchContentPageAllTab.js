'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, ListView, TouchableOpacity, Image, ScrollView, DeviceEventEmitter} from 'react-native';

import {TabNavigator} from 'react-navigation';

import press from "../core/press";
import api from "../core/api";
import styles from "../core/styles";
import Display from "../core/Display";
import NavView from '../core/NavView';
import MultiView from "../component/multiview/index";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import ArrowRight from "../component/ArrowRight";
import MerchantDragonListItem from "../MerchantDragonListItem";
import MerchantNewsItem from "../merchantNews/MerchantNewsItem";
import MerchantSearchList from "./MerchantSearchList";
import constant from "../core/constant";
import * as util from "../core/util";
import ShareMerchantProduct from "../ShareMerchantProduct";
import IndustryConstant from "../industry/IndustryConstant";
import NomalEmpty from "../empty/NomalEmpty";
import ShareModule from "../component/shareModule";

class SearchContentPageAllTab extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status: "content",
            listMerchant: [],
            listProduct: [],
            listNews: [],
            shareId: null,
            shareTitleStr: '',
            ShareDescription: '',
            ShareImage: null,
            shareShow: false,
        }
        this.productData = null;
        this.screenH = constant.WINDOW.height - Display.w1(100);
        this.refNewsItemMap = {};
    }

    componentDidMount() {
        this.listenerSearch = DeviceEventEmitter.addListener('search', this.searchEvent);
        this.info();
    }

    componentWillUnmount() {
        // 移除监听
        this.listenerSearch.remove();
    }

    info = () => {
        var city = api.d.city;
        if (api.d.searchCity && api.d.searchCity.id) {
            city = api.d.searchCity;
        }
        var cityId = 1;
        if (city && city.id) {
            cityId = city.id;
        }
        var code = IndustryConstant.ROOT_TAG;
        api.merchantFilterList('country', code, 0, 5, api.d.search, cityId, this.merchantInfoSuccess, this.merchantInfoError);
        var eventParams = {};
        eventParams.pageIndex = 1;
        eventParams.pageLimit = 4;
        eventParams.keyword = api.d.search;
        eventParams.sortType = "weight";
        eventParams.sortOrder = 'desc';
        api.eventFastPageBefore(eventParams, this.eventPageSuccess, this.eventPageError);
        var newParams = {};
        newParams.pageIndex = 1;
        newParams.pageLimit = 4;
        newParams.searchValue = api.d.search;
        newParams.setMerchant = true;
        newParams.hidden = 1;
        api.bizUserMerchantNewPage(newParams, this.merchantNewSuccess, this.merchantNewError);
        this.setState({listMerchant: [], listProduct: [], listNews: []});
    }

    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({listNews: data.list});
        }
    };
    merchantNewError = (status, resultCode, message, data) => {
        if (data) {
        }
    };

    eventPageSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({listProduct: data.list});
        }
    };

    eventPageError = (status, resultCode, message, data) => {
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({listMerchant: data});
        }
    };
    merchantInfoError = (status, resultCode, message, data) => {
        if (data) {
        }
    };

    searchEvent = (e) => {
        this.info();
    };

    openMerchant = (data) => {
        util.touchRouterWechat(data.code,'home',{userId: data.userId, code: data.code})
        //this.openView("GuideRealEstate", {userId: data.userId, code: data.code});
    };

    MainRelatedbusinesses = () => {
        this.openView("MerchantSearchList");
    };

    openProductList = () => {
        this.openView("SearchProduct", {Product: 'showProduct'});
    };

    openDynamicPage = () => {
        this.openView("MerchantDynamicPage");
    };

    _onScroll = (event) => {
        for (var key in this.refNewsItemMap) {
            if (this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }
    }

    getExhibitionImg = (data) => {
        var file = null;
        if (data.json && data.json.length > 0) {
            var jsonArr = null;
            try {
                jsonArr = JSON.parse(data.json);
            } catch (e) {
            }

            if (jsonArr) {
                for (var i = 0; i < jsonArr.length; i++) {
                    var item = jsonArr[i];
                    if (item.type == 'image' || item.type == 'video') {
                        file = item.value;
                        //break;
                    } else if (item.type == 'link' && item.image) {
                        file = item.image;
                        //break;
                    } else if (item.type == 'web' && item.value && item.value.image) {
                        file = item.value.image;
                        //break;
                    }
                    //如果是图片就可以了
                    if (file && util.isImage(file)) {
                        break;
                    }
                }
            }
        } else if (data.fileUrls && data.fileUrls.length > 0) {
            var fileUrls = data.fileUrls;
            if (fileUrls) {
                //如果有图片就用图片，没有图片才用视频
                for (var i = 0; i < fileUrls.length; i++) {
                    if (util.isImage(fileUrls[i])) {
                        file = fileUrls[i];
                        break;
                    }
                }
                //如果都没有图片
                if (file == null) {
                    file = fileUrls[0];
                }
            }
        }
        return file;
    }

    newsItemShowMore = (id) => {
        for (var key in this.refNewsItemMap) {
            if (key !== id && this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }
    }

    onPressShare = (data) => {
        this.productData = data;
        this.setState({shareShow: true});
    }

    _onContainLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }

    renderContentView = () => {

        var listMerchant = [];
        for (var i = 0; i < this.state.listMerchant.length; i++) {
            var data = this.state.listMerchant[i];
            var item = <TouchableOpacity key={'a' + i}
                                         style={[styles.middle, {marginRight: i == this.state.listMerchant.length - 1 ? 0 : Display.w1(16)}]}
                                         onPress={press.onPress(this.openMerchant, {
                                             userId: data.userId,
                                             code: data.code
                                         })}
            >
                {
                    data.headimg && data.headimg ?
                        <Image style={{width: Display.w1(56), height: Display.w1(56), borderRadius: 3}}
                               source={api.toSource(data.headimg)}/>
                        : null
                }
                <TextView style={{fontSize: 12, color: '#323232', marginTop: Display.w1(5), width: Display.w1(56)}}
                          ellipsizeMode={"tail"} numberOfLines={2}>{data.name}</TextView>
            </TouchableOpacity>
            listMerchant.push(item);
        }

        var listProduct = [];
        var arrLine = [];
        for (var i = 0; i < this.state.listProduct.length;) {
            var arrLine = [];
            for (var j = 0; j < 2; j++) {
                if (!this.state.listProduct[i]) {
                    // arrLine.push(<View key={'j'+j} style={{width:Display.w1(170)}}/>);
                    i++;
                    break;
                }
                arrLine.push(<MerchantDragonListItem key={j} onPressShare={this.onPressShare}
                                                     data={this.state.listProduct[i]}/>);
                if (j == 0) {
                    arrLine.push(<View key={'j' + j} style={styles.flex}/>);
                }
                i++;
            }
            var lineView = <View key={i} style={[styles.line, {
                paddingLeft: Display.w1(15),
                paddingRight: Display.w1(15),
                marginBottom: Display.w1(20)
            }]}>
                {
                    arrLine
                }
            </View>
            listProduct.push(lineView);
        }
        var listNews = [];
        for (var i = 0; i < this.state.listNews.length; i++) {
            let index = i;
            let id = this.state.listNews[i].id;
            listNews.push(
                <View style={{marginLeft: Display.w1(16), marginBottom: Display.w1(12)}} key={'' + index}>
                    <MerchantNewsItem data={this.state.listNews[index]} bShowBuyButton={true}
                                      onPressShowMore={() => {
                                          this.newsItemShowMore(id);
                                      }}
                                      ref={(ref) => {
                                          if (ref && id) {
                                              this.refNewsItemMap[id] = ref;
                                          }
                                      }}
                    />
                </View>
            );
        }


        let searchStatus = 'content';
        if (this.state.listNews.length > 0 || this.state.listProduct.length > 0 || this.state.listMerchant.length > 0) {
            searchStatus = 'content';
        } else {
            searchStatus = 'nothing';
        }
        //分享参数
        var title = this.productData ? this.productData.title : "商品名称";
        var infoContent = this.productData ? this.productData.description : "商品详情";
        var shareImg = '';
        if (this.productData && this.productData.fileJson) {
            try {
                var file = JSON.parse(this.productData.fileJson)
                shareImg = file.illustration[0];
            } catch (e) {

            }

        }

        return (
            <View onLayout={this._onContainLayout} style={[styles.container, {backgroundColor: "#f4f4f4"}]}>
                <ScrollView style={{marginBottom: Display.w(40)}}
                            onScroll={this._onScroll.bind(this)}
                            removeClippedSubviews={true}
                >
                    {
                        searchStatus == "nothing" ?
                            <NomalEmpty noticeString={'努力搜索完成，但列表空空如也'}/> : null
                    }

                    {
                        listMerchant.length > 0 ?
                            <TouchableOpacity onPress={press.onPress(this.MainRelatedbusinesses)}>
                                <View style={[styles.line, styles.middle, {
                                    marginTop: Display.w1(20),
                                    marginBottom: Display.w1(15),
                                    paddingLeft: Display.w1(15),
                                    paddingRight: Display.w1(15)
                                }]}>
                                    <TextView style={[styles.fontTitle18]}>相关企业</TextView>
                                    <View style={styles.flex}/>
                                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                                </View>
                            </TouchableOpacity>
                            : null
                    }
                    {
                        listMerchant.length > 0 ?
                            <View style={[styles.line, styles.left, {
                                paddingLeft: Display.w1(15),
                                paddingRight: Display.w1(15)
                            }]}>
                                {
                                    listMerchant
                                }
                            </View>
                            : null
                    }
                    {
                        listProduct.length > 0 ?
                            <TouchableOpacity onPress={press.onPress(this.openProductList)}>
                                <View style={[styles.line, styles.middle, {
                                    marginTop: Display.w1(25),
                                    marginBottom: Display.w1(15),
                                    paddingLeft: Display.w1(15),
                                    paddingRight: Display.w1(15)
                                }]}>
                                    <TextView style={[styles.fontTitle18]}>商品</TextView>
                                    <View style={styles.flex}/>
                                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                                </View>
                            </TouchableOpacity>
                            : null
                    }
                    {
                        listProduct.length > 0 ?
                            listProduct
                            : null
                    }
                    {
                        listNews.length > 0 ?
                            <TouchableOpacity onPress={press.onPress(this.openDynamicPage)}>
                                <View style={[styles.line, styles.middle, {
                                    marginTop: Display.w1(25),
                                    marginBottom: Display.w1(15),
                                    paddingLeft: Display.w1(15),
                                    paddingRight: Display.w1(15)
                                }]}>
                                    <TextView style={[styles.fontTitle18]}>动态</TextView>
                                    <View style={styles.flex}/>
                                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                                </View>
                            </TouchableOpacity>
                            : null
                    }
                    {
                        listNews.length > 0 ?
                            listNews
                            : null
                    }
                </ScrollView>
                {/*{*/}
                {/*    this.state.shareShow && this.productData && this.productData.merchant ?*/}
                {/*        <TouchableOpacity style={[styles.absolute, styles.middle, styles.right, {*/}
                {/*            height: '100%',*/}
                {/*            width: '100%',*/}
                {/*            backgroundColor: "#40404070",*/}
                {/*            zIndex: 2*/}
                {/*        }]} mOpacity={1} onPress={() => {*/}
                {/*            this.setState({shareShow: false})*/}
                {/*        }}>*/}
                {/*            <ShareMerchantProduct*/}
                {/*                data={this.productData} type="shareBuy" productCode={this.productData.code}*/}
                {/*                activityType={this.productData.typeCode} id={this.productData.merchant.userId}*/}
                {/*                eventCode={this.productData.code} userId={this.productData.merchant.userId}*/}
                {/*                titleString={title} descriptionString={infoContent} imgUrl={shareImg} onPress={() => {*/}
                {/*                this.setState({shareShow: false})*/}
                {/*            }}/>*/}
                {/*            <View style={{height: Display.w1(12)}}/>*/}
                {/*        </TouchableOpacity> : null*/}
                {/*}*/}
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
                            onPressShareSuccess={this.eventAttend}
                            cancle={() => this.setState({shareShow: false})}/>: null
                }
            </View>
        );

    };

    render() {
        let searchStatus = 'content';
        if (this.state.listNews.length > 0 || this.state.listProduct.length > 0 || this.state.listMerchant.length > 0) {
            searchStatus = 'content';
        } else {
            searchStatus = 'content';
        }
        return (
            <View style={[styles.container]}>
                <MultiView status={searchStatus} renderContentView={this.renderContentView}/>
            </View>
        );
    }

}

export default SearchContentPageAllTab;
