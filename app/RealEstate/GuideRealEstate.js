import React, { Component } from 'react'
import {
    View,
    Dimensions,
    Image,
} from 'react-native'
import NavView from "../core/NavView"
import api from "../core/api"
import styles from "../core/styles"
// pages
import RealEstate from './'
import { comStyle, screenW, screenH } from './styles/comStyle';
import BusinessHomePage from "../MerchantHomePage/BusinessHomePage";


export default class GuideRealEstate extends NavView {
    constructor(props) {
        super(props)
        const navParams = this.props.navigation.state.params
        const {
            userId = null,
            code = null,
            pageSelectIndex = 0,
            tagCode = null,
            isLiveStatus = null,
            isLiveEnd = false,
            screenW = Dimensions.get('window').width,
            screenH = Dimensions.get('window').height,
            liveCallBack = null,
            defSelectPageName = null,
            fromClerkStyle = false,
            liveWH = null,
            allowUnfollow = false,
            goBackKey = null,
            goKye = null,
            userCode = '',
            messageData = null
        } = navParams

        this.state = {
            userId, // * 必传
            code, // * 必传
            isLiveStatus,
            pageSelectIndex,
            tagCode,
            screenW,
            screenH,
            liveCallBack, // 从直播页面过来就要从直播页面回去
            isLiveEnd, //是否是直播结束过来的
            currentTemplate: 'estate', // 根据商品详情判断是否是房地产的企业主页
            coverLoading: 'loading',
            merchantInfo: null, // 企业信息主体
            defSelectPageName,
            fromClerkStyle,
            liveWH,
            goBackKey,
            allowUnfollow,
            goKye,
            userCode,
            messageData
        }
    }
    componentDidMount() {
        this.getMerchantInfo()
    }
    componentWillUnmount() {
        const { isLiveEnd } = this.state
        if (isLiveEnd) {
            this.returnToTheStudio()
        }
    }
    render() {
        const { coverLoading } = this.state
        return (
            <View style={[comStyle.container]}>
                {
                    coverLoading === 'loading'?
                        <Image style={[styles.absolute, {resizeMode:"stretch",width: screenW,height: screenH}]} source={require("../img/empty/merchantEmpty.png")}></Image>:
                        this.renderContentView()
                }
            </View>
        )
    }

    onPressOpenDetail= (name,data) => {
        this.props.navigation.push(name,data)
    }

    returnToTheStudio= () => {
        const { goBackKey } = this.state
        if (goBackKey && this.props.navigation && this.props.navigation.goBack){
            this.props.navigation.goBack(goBackKey);
        }
    }

    renderContentView = () => {
        const { goKye, userId, code, isLiveStatus, pageSelectIndex, tagCode, screenW, screenH, liveCallBack, currentTemplate, merchantInfo, defSelectPageName, fromClerkStyle, liveWH, allowUnfollow, goBackKey, userCode, messageData } = this.state
        return (
            <View style={comStyle.container}>
                {
                    currentTemplate === "estate"?
                    <RealEstate
                        userId={userId}
                        code={code}
                        userCode={userCode}
                        goBackKey={goBackKey}
                        merchantInfo={merchantInfo}
                        isLiveStatus={isLiveStatus}
                        allowUnfollow={allowUnfollow}
                    />:
                    <BusinessHomePage
                        goKye={goKye}
                        userId={userId}
                        code={code}
                        userCode={userCode}
                        isLiveStatus={isLiveStatus}
                        pageSelectIndex={pageSelectIndex}
                        tagCode={tagCode}
                        screenW={screenW}
                        screenH={screenH}
                        liveCallBack={liveCallBack}
                        merchantInfo={merchantInfo}
                        defSelectPageName={defSelectPageName}
                        fromClerkStyle={fromClerkStyle}
                        liveWH={liveWH}
                        allowUnfollow={allowUnfollow}
                        messageData={messageData}
                        onPressOpenDetail={this.onPressOpenDetail}
                        returnToTheStudio={this.returnToTheStudio}
                    />
                }
            </View>
        )
    }
    // apis
    getMerchantInfo = () => {
        const { code } = this.state
        let params = {
            merchantCode: code
        }
        api.merchantInfoEvent(params, (status, resultCode, message, data) => {
            console.log('企业引导页企业数据：', data)
            this.setState({
                merchantInfo: data,

            })
            if (data &&  data.merchant) {
                let template = data.merchant.template ? data.merchant.template.templateCode: "shop"
                console.warn('当前选择模版', template)
                this.setState({
                    currentTemplate: template,
                    coverLoading: 'content'
                })
            }
        }, (status, resultCode, message, data) => {
            console.log(message)
            this.setState({
                coverLoading: 'content'
            })
        })
    }
}
