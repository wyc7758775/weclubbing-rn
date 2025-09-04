import React, { Component } from 'react'
import {
    View, Image, StyleSheet, TouchableOpacity
} from 'react-native'
import {comStyle, subFontColor, defaultFontColor, mainWidth, mainColor, BorderRadius} from "../styles/comStyle"
import Display from "../../core/Display"
import TextView from "../../component/TextView"
import api from "../../core/api"
import ArrowDown from "../../component/ArrowDown"
import ArrowUp from "../../component/ArrowUp"
import ArrowRight from "../../component/ArrowRight";
import util from "../../core/util";
import press from "../../core/press";
import CheckinConstant from "../../merchantCheckin/CheckinConstant";
import MemberSignIn from "../../MerchantHomePage/MemberSignIn";


export default class Heading extends Component {
    constructor(props) {
        super(props)
        const { data, isLive, navRouter } = this.props
        this.state = {
            data: data,
            isShowAllDes: false,
            isLive: isLive,
            navRouter: navRouter
        }
    }

    componentWillReceiveProps(nextProps) {
        this.setState({
            data: nextProps.data,
            isLive: nextProps.isLive
        }, () => {
            this.filterInfo()
        })
    }

    filterInfo = () => {
        if (this.props.data && this.props.data.intro) {
            let intro = this.props.data.intro
            let introArr = util.emojiStringArrayFrom(intro)
            if (introArr.length > 30) {
                if (!this.state.isShowAllDes) {
                    intro = introArr.splice(0, 30).join('')
                    intro = intro + '...'
                }
            }
            this.setState({
                intro: intro
            })
        }
    }

    render() {
        const { isLive, isBuyVip, code} = this.props
        return (
            <View style={[styles.card]}>
                { this.preNameView() }
                { this.introView() }
                { isBuyVip ? <MemberSignIn storeCode={code} bLive={false} paddingHorizontal={0}/>: null }
                { isLive === 1 ? this.lineView(): null }
                { isLive === 1 ? this.liveStreamingStatusView(): null }
                { this.certifiedView() }
            </View>
        )
    }
    // 1. 房地产名称
    preNameView = () => {
        let { name, headimg, attentionNum, tagName, merchantType, merchantTypeStatus } = this.props.data
        let MerchantTypeIcon = null
        if (this.props.data && merchantTypeStatus == CheckinConstant.auditStatusPass) {
            if (merchantType == CheckinConstant.ultimate) {
                MerchantTypeIcon = <Image source={require('../../img/merchant/ultimate.png')} style={styles.iconMerchantTypeBox}/>
            }else if (merchantType == CheckinConstant.channel) {
                MerchantTypeIcon = <Image source={require('../../img/merchant/channel.png')} style={styles.iconMerchantTypeBox}/>
            }else if (merchantType == CheckinConstant.mainStore || merchantType == CheckinConstant.branchStore) {
                MerchantTypeIcon = <Image source={require('../../img/merchant/main_store.png')} style={styles.iconMerchantTypeBox}/>
            }
        }
        return (
            <View style={[comStyle.flexRow, styles.marginBottom16]}>
                <View style={[styles.mainImgBox]}>
                    <Image style={[styles.mainImgBox]} source={api.toSource(headimg)}/>
                </View>
                <View style={[styles.proBox]}>
                    <View style={[styles.nameFontBox, comStyle.flexRow]}>
                        <TextView style={[styles.nameFont]} ellipsizeMode={"tail"} numberOfLines={2}>
                            { name }
                        </TextView>
                        {
                            MerchantTypeIcon
                        }
                    </View>
                    <View style={[comStyle.flexRow]}>
                        <TextView style={[styles.subFont]}>{ tagName }</TextView>
                        {/*<TextView style={[styles.subFont, styles.attentionFont]}> { attentionNum }关注 </TextView>*/}
                    </View>
                </View>
            </View>
        )
    }
    // 2. 详细描述
    introView = () => {
        const { intro } = this.state
        return (
            <TouchableOpacity key={'introdown'} style={[comStyle.row, styles.marginBottom16]} onPress={() => this.switchDes()}>
                <TextView style={[comStyle.container, styles.subFont, styles.introFont]}>
                   简介： { intro? intro: '商家什么都没有说' }
                </TextView>
                <View style={styles.arrowBox}>
                    {
                        this.state.isShowAllDes? <ArrowUp/>: <ArrowDown/>
                    }
                </View>
            </TouchableOpacity>
        )
    }
    // 3. 分割线
    lineView = () => {
        return (
            <View style={[comStyle.flexRowCenter]}>
                <View style={styles.line}></View>
            </View>
        )
    }
    // 4. 是否直播
    liveStreamingStatusView = () => {
        return (
            <TouchableOpacity style={[comStyle.flexRow, comStyle.spaceBetween, styles.liveBox]} onPress={press.onLogin(this.navLike)}>
                <View style={[comStyle.flexRow]}>
                    <Image source={require('../images/livkicon.png')} style={styles.liveImgBox}/>
                    <TextView style={styles.liveFont}>我正在直播中，快来看看吧</TextView>
                </View>
                <View style={[styles.liveIngBox]}>
                    <Image source={require('../images/icon-live-blue-GIF.gif')} style={styles.liveIngBox}></Image>
                </View>
            </TouchableOpacity>
        )
    }
    // 5. 未认证标签
    certifiedView = () => {
        const { data } = this.state
        if (data.certified !== 1) {
            return (
                <View style={[comStyle.absolute, {left:Display.w1(140), top:Display.w1(6)}]}>
                    <Image style={{width:Display.w1(56), height:Display.w1(56)}} source={require('../../img/merchant/merchantNotPass.png')}/>
                </View>
            )
        }

    }
    // data active
    switchDes = () => {
        let intro = this.props.data.intro
        this.setState({
            isShowAllDes: !this.state.isShowAllDes,
            intro: intro
        }, () => {
            if (!this.state.isShowAllDes) {
                this.filterInfo()
            }
        })
    }
    // router
    navLike = () => {
        this.props.navRouter()
        // util.QueryEnterpriseLiveBroadcastList(this.state.data,0);
    }
}

const styles = StyleSheet.create({
    card: {
        padding: Display.w1(16),
        backgroundColor: '#ffffff',
        borderRadius: BorderRadius,
        width: mainWidth,
        position: 'relative'
    },
    mainImgBox: {
        width: Display.w1(36),
        height: Display.w1(36),
        borderRadius: Display.w1(8),
        overflow: "hidden"
    },
    nameFont: {
        fontSize: 16,
        fontWeight: 'bold',
        color: defaultFontColor,
        width: Display.w1(220)
    },
    subFont: {
        fontSize: 12,
        color: subFontColor
    },
    introFont: {
        lineHeight: Display.w1(20)
    },
    marginBottom16: {
        marginBottom: Display.w1(16)
    },
    proBox: {
        marginLeft: Display.w1(16)
    },
    nameFontBox: {
        marginBottom: Display.w1(8)
    },
    liveBox: {
        marginTop: Display.w1(16),
    },
    liveIngBox: {resizeMode:'contain',width:Display.w1(14),height:Display.w1(14)},
    transformBox: {
        transform: [{rotate: '270deg'}, {scaleY: -1}]
    },
    line: {
        width: Display.w1(323),
        height: Display.w1(1),
        backgroundColor: 'rgba(240, 240, 240, 0.8)'
    },
    liveFont: {
        fontSize: 12,
        color: mainColor,
        marginLeft: Display.w1(2)
    },
    attentionFont: {
        marginLeft: Display.w1(16)
    },
    liveImgBox: {
        width: Display.w1(24),
        height: Display.w1(16),
        marginRight: Display.w1(10)
    },
    arrowBox: {
        marginTop: Display.w1(5)
    },
    iconChannelBox: {
        width: Display.w1(30),
        height: Display.w1(12),
        marginLeft: Display.w1(8)
    },
    iconMerchantTypeBox: {
        width: Display.w1(30),
        height: Display.w1(15),
        marginLeft: Display.w1(8)
    }
})
