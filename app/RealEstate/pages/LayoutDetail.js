/*
* 修改：加入浏览时长的埋点（算做商品的浏览时长）
* 作者：吴雨村
* 修改时间：2020.8.26 11:40
* */
import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity, ScrollView, DeviceEventEmitter, Image
} from 'react-native'
import TextView from "../../component/TextView"
import {
    BorderRadius,
    comStyle,
    defaultFontColor,
    indexStyle,
    mainWidth,
    screenW,
    subFontColor,
    mainColor
} from "../styles/comStyle"
import Display from "../../core/Display"
import NavView from "../../core/NavView"
import CSwiper from "../component/CSwiper"
import LayoutPreList from "../renders/LayoutPreList"
import { isHasVideo } from '../assets/util'
import { getLayoutDetail, getOtherLayoutDetail, getProjectDetail } from '../../core/api/RealEstate'
import { numberToTenThousand } from '../assets/util'
import ButtonLinkMan from '../renders/ButtonLinkMan'
import MultiView from "../../component/multiview";
import CStatusBar from "../component/CstatusBar";
import NomalEmpty from "../../empty/NomalEmpty";
import press from "../../core/press";
import ShareMerchantProduct from "../../ShareMerchantProduct";
import goldStyles from "../../core/styles"
import CSwiperMask from '../component/CSwiperMask'
import ArrowRight from "../../component/ArrowRight";
import ShareModule from "../../component/shareModule";
import api from "../../core/api";
import radar from "../../component/radar";


export default class LayoutDetail extends NavView {
    constructor(props) {
        super(props)
        let { estateUnitInfo, phoneLinkManData = null, shareData = null, isShowRight = true } = props.navigation.state.params
        this.scene = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.scene) {
            this.scene = this.props.navigation.state.params.scene;
        }

        this.sceneDT = '0';
        if (this.props.navigation.state.params && this.props.navigation.state.params.sceneDT) {
            this.sceneDT = this.props.navigation.state.params.sceneDT;
        }
        this.state = {
            estateUnitInfo: estateUnitInfo,
            estateUnitInfos: null,
            currentSwiperIndex: 1,
            currentStatusIndex: '图片',
            imgSwiperList: [],
            mainInfo: null,
            unitTags: null,
            entry: null,
            menusArray: [],
            status: 'loading',
            estatePanoramicUrl: '',
            phoneLinkManData: phoneLinkManData,
            shareData: shareData, // 要分享的需要的数据
            shareRewardShow: false,
            isShowRight: isShowRight
        }
    }
    componentDidMount () {
        this.apiGetOtherLayoutDetail()
        this.apiGetLayoutDetail()
    }
    componentWillUnmount () {
        radar.cancelRadarCollect();
        radar.routingRecordRemove();
    }
    radarCollect = (startTimestamp,houserId) => {
        if (!this.state.shareData) return
        const { eventCode } = this.state.shareData;
        let merchantCode = this.state.shareData && this.state.shareData.goodInfoData.merchant ? this.state.shareData.goodInfoData.merchant.code : '';
        if (eventCode && startTimestamp && api.d.user && api.d.user.id){
            if (RadarJumpRoutingRecord == 'clerk' && RadarJumpRoutingRecordCuId != ''){
                this.scene = RadarJumpRoutingRecord;
                this.sceneDT = RadarJumpRoutingRecordCuId;
            }

            let currentTimestamp = new Date().getTime();
            let params = {};
            params.eventCode = eventCode;
            // params.productCode =  data.code; //货源
            params.merchantCode = merchantCode;
            params.scene = this.scene != '' ? this.scene + merchantCode : 'APP' + merchantCode;
            params.sceneDT = this.sceneDT;
            params.visitor = 'app'+currentTimestamp+'abc', //游客标识：客户端+一串时间戳+随机字符串 例如：app2937489757987abc
            params.pageDescribe = '商品详情';
            params.progress = 100;
            params.higherLevelCode  = this.state.shareData && this.state.shareData.userCode ? this.state.shareData.userCode : ''; //邀请人的userCode
            radar.getOfCurrentRadar('goods', params, startTimestamp);
        }
    }
    render() {
        const { isFinishLoading, shareRewardShow, phoneLinkManData } = this.state
        return (
            <View style={comStyle.container}>
                {
                    this.state.menusArray.length > 0?
                        <MultiView initHint={'500'} status={this.state.status} renderContentView={this.renderView} />: null
                }
                {
                    this.state.menusArray.length === 0 && isFinishLoading ? <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} /> : null
                }
                {
                    phoneLinkManData && phoneLinkManData.phoneList.length > 0? <ButtonLinkMan  imgUrl={this.state.phoneLinkManData.channelHeadImg} phoneList={this.state.phoneLinkManData.phoneList}/>: null
                }
                {
                    shareRewardShow  ?
                        this.shareView() : null
                }
            </View>
        )
    }
    renderView = () => {
        const {
            imgSwiperList, estateUnitInfos, currentSwiperIndex, currentStatusIndex, mainInfo, unitTags, entry,
            videoUrl, panoramicUrl, estatePanoramicUrl, menusArray
        } = this.state
        return (
            <View style={comStyle.container}>
                <ScrollView scrollIndicatorInsets={{ right: 1 }}>
                    {/* 轮播图 */}
                    <CSwiper
                        absoluteTop={(screenW - Display.w1(60))}
                        ref={(c) => { this._carousel = c }}
                        getVideoRef={(ref) => {this.videoRef = ref}}
                        imageData={imgSwiperList}
                        VideoData={videoUrl}
                        panoramicUrl={panoramicUrl}
                        estatePanoramicUrl={estatePanoramicUrl}
                        currentSwiperIndex={currentSwiperIndex}
                        handleSwitchType={this.handleSwitchType}
                        nav3DHtml={this.nav3DHtml}
                        currentStatusIndex={currentStatusIndex}
                        menusArray={menusArray} />
                    <View style={[comStyle.flexColumnCenter, indexStyle.headingBox]}>
                        {/*  户型基本信息  */}
                        {mainInfo && unitTags && entry ? this.LayoutInfoView() : null}
                        {/* 其他户型 */}
                        {estateUnitInfos && estateUnitInfos.length > 0 ? this.otherView() : null}
                    </View>
                </ScrollView>
                <CStatusBar
                    titleBgColor={this.state.titleBgColor}
                    statusBgColor={this.state.statusBgColor}
                    headIndicate={this.state.headIndicate}
                    titleOpacity={this.state.titleOpacity}
                    // extraView={this.ShoppingCartView} 购物车暂时不需要
                    menusList={['户型详情']}
                    handleShare={this.handleShare}
                    switchItem={this.switchMenusItem}
                    isShowRight={this.state.isShowRight}
                />
            </View>
        )
    }
    LayoutInfoView = () => {
        return (
            <View style={[styles.layoutCard]}>
                {this.topInfoView()}
                {this.bottomView()}
            </View>
        )
    }
    topInfoView = () => {
        const { mainInfo } = this.state
        let numSellingPriceType = Number(mainInfo.sellingPriceType)
        let price = numSellingPriceType === 1 ? `¥${mainInfo.price}起`: numSellingPriceType === 2? `¥${mainInfo.price}起`: '面议'
        return (
            <React.Fragment>
                {/* 名称 */}
                <View style={[comStyle.row, styles.titleBox]}>
                    <TextView style={[styles.titleFont]}>{mainInfo.name}</TextView>
                    {/*<TextView style={[styles.subFont]}>在售</TextView>*/}
                </View>
                {/* 户型标签 */}
                <View style={[comStyle.flexRow, comStyle.spaceAround, { flexWrap: 'wrap' }]}>
                    {
                        mainInfo.unitTags.map((item, index) => {
                            return <View style={styles.tagBox} key={index}>
                                <TextView style={styles.tagFont}>
                                    {item.tag}
                                </TextView>
                            </View>
                        })
                    }
                </View>
                {/*  主要信息  */}
                <View style={[comStyle.flexRow, comStyle.spaceAround, styles.mainBox]}>
                    <View style={[comStyle.flexColumnCenter]}>
                        <TextView style={styles.mainNameFont}>{ price }</TextView>
                        <TextView style={styles.mainValueFont}>售价</TextView>
                    </View>
                    <View style={[comStyle.flexColumnCenter, comStyle.container, {minWidth: Display.w1(100)}]}>
                        <TextView style={styles.mainNameFont}>{mainInfo.unitStructure}</TextView>
                        <TextView style={styles.mainValueFont}>户型</TextView>
                    </View>
                    <View style={[comStyle.flexColumnCenter]}>
                        <TextView style={styles.mainNameFont}>{mainInfo.buildingArea}</TextView>
                        <TextView style={styles.mainValueFont}>面积</TextView>
                    </View>
                </View>
            </React.Fragment>
        )
    }
    bottomView = () => {
        const { entry, mainInfo } = this.state
        return (
            <View>
                {/* 更多信息 */}
                <View style={[comStyle.flexRowCenter, comStyle.spaceBetween, styles.moreInfoBox]}>
                    {
                        entry.map((item, index) => {
                            return <View style={[comStyle.flexRow, styles.infoItemBox]} key={index}>
                                <TextView style={styles.nameFont}>{item.title}：</TextView>
                                <TextView style={styles.valueFont}>{item.details }</TextView>
                            </View>
                        })
                    }
                </View>
                {/*  查看详情  */}
                <TouchableOpacity onPress={() => this.navProjectDetail()} style={[comStyle.flexRow, comStyle.spaceBetween]}>
                    <View style={[comStyle.flexRow, styles.navInfoItemBox]}>
                        <TextView style={styles.nameFont}>所属楼盘：</TextView>
                        <TextView style={[styles.valueFont]}>{ mainInfo.property }</TextView>
                    </View>
                    <ArrowRight/>
                </TouchableOpacity>
            </View>
        )
    }
    otherView = () => {
        let { estateUnitInfos } = this.state
        return (
            <View style={[styles.otherBox, comStyle.flexColumnCenter]}>
                <LayoutPreList BackgroundColor={'#eaeaea'} name={'本楼盘其他户型'} CardWidth={'100%'} data={estateUnitInfos} onRouter={this.navLayoutDetail} />
            </View>
        )
    }
    shareView = () => {
        const { shareData, estatePanoramicUrl, mainInfo, shareRewardShow } = this.state
        if (!shareData || !mainInfo) return
        const { isMineClerk, goodInfoData, isStaff } = shareData
        let title = mainInfo.name ? mainInfo.name : '商品名称'
        let infoContent = '户型详情'
        let imageUrl = estatePanoramicUrl ||  null
        return (
            <ShareModule
                titleString={title}
                descriptionString={infoContent}
                imgUrl={imageUrl}
                isShow={shareRewardShow}
                height={this.screenH}
                type={'layout'}
                data={goodInfoData}
                extraData={mainInfo}
                bottomArray={[ '海报', '微信', '朋友圈', '链接']}
                isMineClerk={isMineClerk}
                isStaff={isStaff}
                eventCode={goodInfoData.code}
                activityType={goodInfoData.typeCode}
                userId={goodInfoData.merchant.userId}
                merchantCode={goodInfoData.merchant.code}
                cancle={() =>  this.setState({ shareRewardShow: false })}/>
        )
    }
    // init
    fitterInfo = (data) => {
        try {
            // 1. 图片/视频/3D图轮播
            let menusArray = []
            let imgSwiperList = []
            let videoUrl = ''
            let panoramicUrl = data.panoramicUrl? data.panoramicUrl: ''
            let estatePanoramicUrl = ''
            data.medias.map(item => {
                if (item.type === 'image') {
                    imgSwiperList.push(item.url)
                }
                else if (item.type === 'video') {
                    videoUrl = item.url
                }
            })
            estatePanoramicUrl = data.coverImg? data.coverImg: imgSwiperList[0]
            if (estatePanoramicUrl !== '' && panoramicUrl !== '') {
                menusArray.push('VR看房')
            }
            if (videoUrl !== '') {
                menusArray.push('视频')
            }
            if (imgSwiperList.length > 0) {
                menusArray.push('图片')
            }
            // 2. 房产标签
            let unitTags = []
            data.unitTags.map(item => {
                unitTags.push(item.tag)
            })
            // 3. 主要信息 - 价格 户型 面积
            let mainInfo = {
                id: data.id,
                name: data.title,
                price: data.price,
                unitStructure: data.unitStructure,
                buildingArea: data.buildingArea + '㎡',
                unitTags: data.unitTags,
                property: data.property,
                isFinishLoading: true,
                sellingPriceType: data.sellingPriceType,
                estatePanoramicUrl: estatePanoramicUrl
            }
            // 4. 其他标签
            // let entry =  data.unitModules && data.unitModules.length > 0 ? data.unitModules[0].entry: []
            let entry = [
                {
                    title: '建筑面积',
                    details: data.buildingArea !== ''? data.buildingArea + '㎡' : '暂无'
                }, {
                    title: '可用面积',
                    details: data.availableArea !== ''? data.availableArea + '㎡' : '暂无'
                }, {
                    title: '类型',
                    details: data.unitType !== ''? data.unitType: '暂无'
                }, {
                    title: '楼层高度',
                    details: data.floorHeight !== ''? data.floorHeight + '米' : '暂无'
                }, {
                    title: '户型分布',
                    details: data.unitDistribution !== ''? data.unitDistribution: '暂无'
                }, {
                    title: '首付比例',
                    details: data.downPaymentRatio !== ''? data.downPaymentRatio: '暂无'
                }
            ]
            this.setState({
                imgSwiperList: imgSwiperList,
                unitTags: unitTags,
                mainInfo: mainInfo,
                entry: entry,
                videoUrl: videoUrl,
                panoramicUrl: panoramicUrl,
                menusArray: menusArray,
                estatePanoramicUrl: estatePanoramicUrl,
                currentStatusIndex: menusArray[0],
                isFinishLoading: false

            })
            let startTimestamp = new Date().getTime();
            this.radarCollect(startTimestamp,data.id);
        } catch (err) { console.log(err) }
    }
    // apis
    apiGetOtherLayoutDetail = () => {
        let { estateCode, id } = this.state.estateUnitInfo
        let params = {
            index: 1,
            limit: 10,
            estateCode: estateCode, // '663726578494109847'
            id: id  // 30
        }
        getOtherLayoutDetail(params, (status, resultCode, message, data) => {
            console.log('其他户型：', data)
            this.setState({
                status: 'content',
            })
            if (data) {
                this.setState({
                    estateUnitInfos: data.list,
                })
            }
        }, () => {
            this.setState({
                status: 'content'
            })
        })
    }
    apiGetLayoutDetail = () => {
        let { estateCode, id } = this.state.estateUnitInfo
        let params = {
            id: id
        }
        getLayoutDetail(params, (status, resultCode, message, data) => {
            console.log('户型详情：', data)
            if (data) {
                this.fitterInfo(data)
            }
        }, () => { })
    }
    // data active
    handleSwitchType = (item) => {
        this.setState({
            currentStatusIndex: item
        })
    }
    pauseVideo = () => {
        if (this.videoRef) {
            this.videoRef.pause()
        }
    }
    handleShare = () => {
        this.setState({ shareRewardShow: true})
    }
    shareRewardOff = () => {
        this.setState({ shareRewardShow: false})
    }
    // router
    navLayoutDetail = (data) => {
        const { phoneLinkManData, shareData, isShowRight } = this.state
        let options = {
            estateUnitInfo: data,
            phoneLinkManData: phoneLinkManData,
            shareData: shareData,
            isShowRight: isShowRight
        }
        DeviceEventEmitter.emit('NavView', { func: 'replace', name: 'LayoutDetail', options: options })
    }
    nav3DHtml = (data) => {
        this.pauseVideo()
        this.openView("HtmlContent", { content: { title: "全景3D", url: this.state.panoramicUrl } })
    }
    navProjectDetail = () => {
        this.exitView()
    }
}

const styles = StyleSheet.create({
    layoutCard: {
        width: mainWidth,
        padding: Display.w1(16),
        borderRadius: BorderRadius,
        backgroundColor: '#ffffff'
    },
    infoItemBox: {
        marginBottom: Display.w1(12),
        minWidth: (mainWidth - 32)/2 - Display.w1(20)
    },
    navInfoItemBox: {
        minWidth: (mainWidth - 32)/2 - Display.w1(20)
    },
    moreInfoBox: {
        borderTopWidth: Display.w1(1),
        borderStyle: 'solid',
        borderColor: 'rgba(240, 240, 240, 0.8)',
        paddingTop: Display.w1(24)
    },
    nameFont: {
        fontSize: 12,
        color: subFontColor
    },
    valueFont: {
        fontSize: 12,
        color: defaultFontColor,
        maxWidth: Display.w1(200)
    },
    titleBox: {
        alignItems: 'flex-end',
        marginBottom: Display.w1(13),
    },
    titleFont: {
        fontSize: 18,
        color: '#000000'
    },
    subFont: {
        fontSize: 10,
        color: '#FF6F00',
        marginBottom: Display.w1(3),
        marginLeft: Display.w1(8)
    },
    tagBox: {
        backgroundColor: '#rgba(245, 245, 2450, 0.8)',
        height: Display.w1(16),
        borderRadius: Display.w1(8),
        paddingHorizontal: Display.w1(9),
        marginBottom: Display.w1(5)
    },
    tagFont: {
        fontSize: 10,
        color: '#808080',
        lineHeight: Display.w1(16)
    },
    mainBox: {
        marginTop: Display.w1(16),
        paddingBottom: Display.w1(16)
    },
    mainNameFont: {
        fontSize: 18,
        color: mainColor,
        lineHeight: Display.w1(22),
        textAlign: 'center'
    },
    mainValueBox: {
        width: Display.w1(32),
        height: Display.w1(16),
        borderRadius: Display.w1(8),
        backgroundColor: '#808080',
        marginTop: Display.w1(2)
    },
    mainValueFont: {
        fontSize: 10,
        color: '#808080',
        marginTop: Display.w1(3)
    },
    otherBox: {
        width: '100%',
    }
})
