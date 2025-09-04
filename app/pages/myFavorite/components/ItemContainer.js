import React, { Fragment }  from 'react'
import {
    View, TouchableOpacity, Image, StyleSheet, ImageBackground, Platform
} from 'react-native'
import PropTypes from 'prop-types'
import comStyles from "../../../core/styles"
import NavView from "../../../core/NavView"
import Display from "../../../core/Display"
import TextView from "../../../component/TextView"
import util from "../../../core/util"
import api from "../../../core/api"
import ImageCache from "../../../component/ImageCache"
import styles from '../../../core/styles'
import {getFileUrls, overDueByInfoStatus} from "../assets/util"

class ItemContainer extends NavView {
    constructor(props) {
        super(props)
    }
    static defaultProps = {
        children: null,
        tagChildren: null,
        data: null,
        type: 'goods',
        isShowBatchMask: false,
    }
    props: {
        children: PropTypes.any,
        tagChildren: PropTypes.any,
        data: PropTypes.object,
        operationalHandle: PropTypes.func,
        type: PropTypes.string,
        index: PropTypes.any,
        isShowBatchMask: PropTypes.bool
    }
    render () {
        return (
            <View style={[curStyle.sizeContainer, curStyle.container]} >
                { this.tagTypeView() }
                { this.maskView() }
                { this.batchMaskView() }
                { this.overDueView(this.props.status, this.props.currentText) }
                <TouchableOpacity style={[comStyles.line, comStyles.middle, { marginBottom: Display.w1(11) }]} onPress={() => this.props.operationalHandle({...this.props.data, type: 'detail'})}>
                    { this.HeadImgView() }
                    { this.childrenView() }
                </TouchableOpacity>
                <View style={[comStyles.line, comStyles.middle, curStyle.bottomCard]}>
                    { this.infoView() }
                    { this.OperationalView() }
                </View>
            </View>
        )
    }
    // 1. 封面头像哦
    HeadImgView = () => {
        const { data } = this.props
        let headImg = ''
        let currentType = 'image'
        let status = true
        try {
            if (data.typeName === 'company') {
                headImg = data.info.bgs && data.info.bgs.length > 0 && data.info.bgs[0]
            } else if (data.typeName === 'event') {
                headImg = JSON.parse(data.info.fileJson).illustration[0]
            } else if (data.typeName === 'news') {
                headImg = getFileUrls(data.info.json, data.info.fileUrls).pop()
                currentType  = util.getFileUrlsType(data.info.json)
            }
            status = overDueByInfoStatus(data)
        } catch (e) {console.log(e)}
        if (!headImg) return // 为空的时候就不要这个玩意儿了
        return (
            <View style={[curStyle.headImgCard, curStyle.headImgSize]}>
                <ImageCache
                    width={Display.w1(72)}
                    height={Display.w1(72)}
                    borderRadius={Display.w1(8)}
                    style={[curStyle.headImgSize]}
                    resizeMode={'cover'}
                    source={api.toSource(headImg)}/>
                {
                    currentType === 'image'? null:
                    currentType === 'video'?
                        <View
                            style={[comStyles.center, comStyles.middle, comStyles.absolute, curStyle.headImgSize, {zIndex: 9}]}>
                            <Image style={curStyle.placeIconSize} source={require("../../../img/icon/VideoPlayer/VideoPlay.png")}></Image>
                        </View>:
                        currentType === 'link'?
                        <View
                            style={[comStyles.center, comStyles.middle, comStyles.absolute, curStyle.headImgSize, {zIndex: 9}]}>
                            <Image style={curStyle.placeIconSize} source={require("../../../RealEstate/images/360°.png")}></Image>
                        </View>: null
                }
                {
                    !status?
                        <View  style={[curStyle.headImgCard, curStyle.headImgSize, comStyles.absolute, {top: 0, left: 0, backgroundColor: 'rgba(1, 1, 1, 0.5)'}]}>
                        </View>: null
                }

            </View>
        )
    }
    // 2. children
    childrenView = () => {
        const { children } = this.props
        if (children) {
            return (
                <Fragment>
                    {
                        children()
                    }
                </Fragment>

            )
        }
    }
    // 3. 厂家名字和收藏的时间
    infoView = () => {
        const { data } = this.props
        if (!data) return
        return (
            <View style={[comStyles.line, comStyles.left, curStyle.infoViewBox]}>
                <TextView style={[curStyle.defaultFont, styles.centerView]}  ellipsizeMode={"tail"} numberOfLines={1}>
                    { data.storeName }
                </TextView>
                <TextView style={[curStyle.defaultFont, curStyle.timeFont, styles.centerView]}>
                    { util.timeChangeDateNoZiYear(data.createdTime) }
                </TextView>
            </View>

        )
    }
    // 4. 操作按钮
    OperationalView = () => {
        const { operationalHandle } = this.props
        return (
            <TouchableOpacity onPress={() => operationalHandle({...this.props.data, type: 'mask'})}>
                <TextView style={curStyle.Points}>
                    ...
                </TextView>
            </TouchableOpacity>
        )
    }
    // 5. 企业类型 - 仅仅是企业类别
    tagTypeView = () => {
        const { data } = this.props
        if (data.typeName === 'company') {
            return (
                <View style={[ comStyles.absolute, curStyle.merchantTagBox]}>
                    <TextView style={curStyle.merchantTagFont} ellipsizeMode={"tail"} numberOfLines={1}>
                        {data.info && data.info.tagName}
                    </TextView>
                </View>
            )
        }
    }
    // 6. 遮造层children
    maskView = () => {
        const { data, operationalHandle } = this.props
        if (data.isShowMask) {
            return (
                <TouchableOpacity style={[comStyles.absolute, curStyle.sizeContainer, curStyle.maskBox]} onPress={() => operationalHandle({type: 'allCloseMask'})}>
                    {
                        this.maskChildren()
                    }
                </TouchableOpacity>
            )
        }
    }
    maskChildren = () => {
        const { operationalHandle } = this.props
        const ButtonArray = [
            {
                name: '分享',
                imageIcon: <Image style={curStyle.buttonIcon} source={ require('../images/icon_share.png')} />,
                type: 'share'
            }, {
                name: '删除收藏',
                imageIcon: <Image style={curStyle.buttonIcon} source={ require('../images/icon_delete.png')} />,
                type: 'delete'
            }, {
                name: '批量管理',
                imageIcon: <Image style={curStyle.buttonIcon} source={ require('../images/icon_version.png')} />,
                type: 'batchManage'
            },
        ]
        return (
            <View style={[comStyles.absolute, comStyles.line, comStyles.centerView, curStyle.sizeContainer, curStyle.maskBox]}>
                {
                    ButtonArray.map((item, index) => {
                        return (
                            <TouchableOpacity key={index} style={[comStyles.centerView, curStyle.itemButtonBox]} onPress={() => operationalHandle({...this.props.data, type: item.type})}>
                                <View style={[comStyles.centerView, curStyle.itemButtonCard]}>
                                    {
                                        item.imageIcon
                                    }
                                </View>
                                <TextView style={[curStyle.itemButtonFont]}>
                                    {
                                        item.name
                                    }
                                </TextView>
                            </TouchableOpacity>
                        )
                    })
                }
            </View>
        )
    }
    // 7. 批量遮挡层
    batchMaskView = () => {
        const { data, operationalHandle, isShowBatchMask } = this.props
        let checkImg = data.isSelect?
            <Image style={curStyle.selectIconBox} source={ require('../../../img/workbench/checkbox_selected.png')} />:
            <Image style={curStyle.selectIconBox} source={ require('../../../img/workbench/checkbox.png')} />
        if (isShowBatchMask) {
            return (
                <TouchableOpacity style={[comStyles.absolute, curStyle.batchMaskCard, curStyle.sizeContainer, curStyle.batchMaskSize]} onPress={() => operationalHandle({...this.props.data, type: 'select'})}>
                    <View style={[comStyles.absolute, comStyles.centerView, curStyle.batchMaskBox]}>
                        {checkImg}
                    </View>
                </TouchableOpacity>
            )
        }
    }

    // 8. 过期标签
    overDueView = (status, currentText) => {
        if (!status) {
            return (
                <View style={[curStyle.overDueBox]}>
                    <TextView style={[curStyle.overDueFont]}>
                        {currentText}
                    </TextView>
                </View>
            )
        }
    }
}

export default ItemContainer

const curStyle = StyleSheet.create({
    overDueBox: {
        borderWidth: StyleSheet.hairlineWidth,
        borderStyle: 'solid',
        borderColor: '#FF6F00',
        height: Display.w1(16),
        borderRadius: Display.w1(8),
        width: 60,
        justifyContent: 'center',
        position: 'absolute',
        right: Display.w1(12),
        bottom: Display.w1(39)
    },
    overDueFont: {
        fontSize: util.displayFontSizeLock(10),
        color: '#FF6F00',
        lineHeight: Display.w1(16),
        textAlign: 'center'
    },
    sizeContainer: {
        width: Display.w1(343),
        // height: Display.w1(132),
        borderRadius: Display.w1(8),
    },
    headImgSize: {
        width: Display.w1(72),
        height: Display.w1(72),
        borderRadius: Display.w1(8)
    },
    placeIconSize: {
        width: Display.w1(24),
        height: Display.w1(24)
    },
    headImgCard: {
        backgroundColor: '#ededed'
    },
    container: {
        backgroundColor: 'white',
        paddingTop: Display.w1(16),
        paddingLeft: Display.w1(12),
        paddingRight: Display.w1(12),
        position: 'relative',
        marginBottom: Display.w1(12)
    },
    bottomCard: {
        borderTopWidth: Display.w1(1),
        borderStyle: 'solid',
        borderColor: '#EEEEEE',
        justifyContent: 'space-between'
    },
    maskBox: {
        backgroundColor: 'rgba(1, 1, 1, 0.5)',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1,

    },
    Points: {
        height: Display.w1(29),
        width: Display.w1(36),
        lineHeight: Display.w1(20),
        fontSize: util.displayFontSizeLock(20),
        color: '#A0A0A0',
        textAlign: 'center'
    },
    timeFont: {
        marginLeft: Display.w1(8)
    },
    defaultFont: {
        fontSize: util.displayFontSizeLock(10),
        color: '#A0A0A0',
        // lineHeight: Display.w1(29),
        maxWidth: Display.w1(120)
    },
    infoViewBox: {
        height: Display.w1(29)
    },
    // 5
    merchantTagBox: {
        backgroundColor: global_mainColor.mainColor,
        height: Display.w1(16),
        width: Display.w1(56),
        alignItems: 'center',
        justifyContent: 'center',
        borderBottomRightRadius: Display.w1(4),
        borderBottomLeftRadius: Display.w1(4),
        right: Display.w1(12),
        top: 0
    },
    merchantTagFont: {
        fontSize: util.displayFontSizeLock(11),
        color: 'white'
    },
    // 6
    buttonIcon: {
        width: Display.w1(15),
        height: Display.w1(15)
    },
    itemButtonCard: {
        width: Display.w1(28),
        height: Display.w1(28),
        backgroundColor: 'white',
        borderRadius: Display.w1(14)
    },
    itemButtonBox: {
        marginLeft: Display.w1(19),
        marginRight: Display.w1(19)
    },
    itemButtonFont: {
        fontSize: util.displayFontSizeLock(10),
        color: 'white',
        marginTop: Display.w1(8)
    },
    // 7
    batchMaskCard: {
        right: 0,
        top: 0,
        zIndex: 2
    },
    batchMaskBox: {
        width: Display.w1(36),
        height: Display.w1(126),
        right: 0,
        top: 0,
        zIndex: 1,
        backgroundColor: 'rgba(1, 1, 1, 0)'
    },
    batchMaskSize: {
        top: 0,
        right: 0,
        bottom: 0,
        
    },
    selectIconBox: {
        width: Display.w1(20),
        height: Display.w1(20)
    }
})
