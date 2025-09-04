import React, {Component} from 'react'
import {View, Image, TouchableOpacity, DeviceEventEmitter, Linking, StyleSheet} from "react-native"
import press from "../../../core/press"
import Display from "../../../core/Display"
import styles from "../../../core/styles"
import TextView from "../../../component/TextView"
import ImageCache from "../../../component/ImageCache"

// pas = Primary and secondary 主次
export class OptionButtonView extends Component {
    render() {
        const {activeStatus = true, status, pas, optionHandle} = this.props
        let buttonBoxStyle = {}
        if (pas === 'main') {
            buttonBoxStyle = !activeStatus ? { backgroundColor: '#D8D8D8' }: pageStyles.mainButtonBox
        } else {
            buttonBoxStyle = pageStyles.minorButtonBox
        }
        return (
            <TouchableOpacity
                style={[styles.centerView, pageStyles.defaultButtonBox, buttonBoxStyle]}
                onPress={press.onPress(optionHandle, {status: status, activeStatus: activeStatus})}>
                <TextView style={pas === 'main' ? pageStyles.mainFont : pageStyles.minorFont}>{status}</TextView>
            </TouchableOpacity>
        )
    }
}

// 商品头部 实体商品/虚拟商品 and 运费模版
export class GoodHeaderView extends Component {
    render() {
        const {product = null, productImg, productStr, productStrColor, extraData = null} = this.props
        return (
            <View style={[styles.line, styles.middle, {marginBottom: Display.w1(8)}]}>
                {productImg}
                <TextView style={{
                    fontSize: 12,
                    color: productStrColor,
                    marginLeft: Display.w1(8)
                }}>{productStr}</TextView>
                <View style={styles.flex}/>
                {
                    product.orderLogisticsTemple ?
                        <TextView numberOfLines={1}  style={{
                            maxWidth: Display.w1(240),
                            fontSize: 12,
                            color: "#a0a0a0"
                        }}>运费模板：{product.orderLogisticsTemple.name}</TextView>
                        : null
                }
                {
                    extraData?
                        <TextView style={{
                            maxWidth: Display.w1(220),
                            fontSize: 12,
                            color: "#a0a0a0"
                        }}>该类商品仅能在电脑后台进行编辑</TextView>
                        : null
                }
            </View>
        )
    }
}

// 商品展示
export class GoodInfoView extends Component {
    render() {
        const {image, strStatus, stringPrice, typeCodeName, title, strEndTime, typeCode, addressType, priceChanged, data, productStrStatus, currentGoodStatus = null, isShowBg = true} = this.props
        return (
            <View style={[styles.line, {maxHeight: Display.w1(100)}]}>
                <View>
                    <View style={pageStyles.imgBox}>
                        <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={4}
                                    source={image ? image : ''}/>
                    </View>
                    {
                        strStatus !== '' && isShowBg ?
                            <View style={[styles.centerView, styles.absolute, pageStyles.strStatusBox]}>
                                <TextView style={pageStyles.strStatusFont}>{strStatus}</TextView>
                                {
                                    productStrStatus !== ''  ?
                                        <View style={pageStyles.produceStrStatusBox}>
                                            {/*<TextView style={pageStyles.produceStrStatusFont}>{productStrStatus}</TextView>*/}
                                        </View> : null
                                }
                            </View> : null
                    }
                    {
                        productStrStatus !== ''  ?
                            <View style={[styles.centerView, styles.absolute, pageStyles.strStatusBox]}>
                                <View style={pageStyles.produceStrStatusBox}>
                                    <TextView style={pageStyles.produceStrStatusFont}>{productStrStatus}</TextView>
                                </View>
                            </View> : null
                    }
                </View>
                <View style={{marginLeft: Display.w1(12), height: '100%'}}>
                    <View style={[styles.line, styles.middle]}>
                        <View style={{height: Display.w1(42)}}>
                            <TextView style={pageStyles.goodNameBox} numberOfLines={2}>
                                {title}
                            </TextView>
                        </View>
                        {
                            priceChanged === 1 ?
                                <View style={{width: 6, height: 6, borderRadius: 3, backgroundColor: '#FF0000'}}/>
                                : null
                        }
                    </View>
                    <View style={[styles.line, styles.bottom, {marginTop: Display.w1(4), alignItems: 'center'}]}>
                        {
                            currentGoodStatus === '待发布' || currentGoodStatus === '待审核'?
                                <TextView style={pageStyles.priceBefondFont}>
                                    { typeCode === 'estate'? '货源定金': '出厂价'}
                                </TextView> : null
                        }
                        <TextView style={pageStyles.priceIconFont}>¥</TextView>
                        <TextView style={pageStyles.priceValueFont}>{stringPrice}</TextView>
                    </View>
                    {
                        currentGoodStatus === '待发布' || currentGoodStatus === '待审核' ?
                            <View
                                style={{height: Display.w1(12), width: Display.w1(36), borderRadius: Display.w1(6),  backgroundColor: currentGoodStatus === '待发布'? '#F4FAFF': '#FFF8F2', marginTop: Display.w1(12)}}>
                                <TextView style={{color: currentGoodStatus === '待发布'? global_mainColor.mainColor: '#FF6F00', fontSize: 10, lineHeight: Display.w1(12),}}> { currentGoodStatus === '待发布'? '待发布': '审核中'  }</TextView>
                            </View>:
                            <View style={[styles.line, styles.middle, {marginTop: Display.w1(12)}]}>
                                <TextView style={{fontSize: 12, color: '#FF6F00'}}>{strEndTime}</TextView>
                                <View style={{flex: 1}}></View>
                                {
                                    this.getProductTypeView({
                                        typeCode: typeCode,
                                        addressType: addressType
                                    })
                                }
                                {/* {
                                    typeCodeName ? <View style={[styles.centerView, pageStyles.typeCodeNameBox]}>
                                        <TextView style={pageStyles.typeFont}>{typeCodeName}</TextView>
                                    </View> : null
                                } */}
                                {
                                    typeCodeName ?<View style={[styles.centerView, {
                                        borderRadius:  20,
                                        backgroundColor: typeCodeName === '原价'?'rgb(247, 247, 247)': '#FFF8F2',
                                        marginLeft: Display.w1(4),
                                        paddingHorizontal: Display.w1(4),
                                        paddingVertical: Display.w1(2)
                                    }]}>
                                        <TextView style={{fontSize: 10, color: typeCodeName === '原价'? 'rgb(117, 117, 117)': '#FF6F00'}}>{typeCodeName}</TextView>
                                    </View>: null
                                }

                            </View>
                    }
                </View>
            </View>
        )
    }

    getProductTypeView = ({typeCode, addressType}) => {
        let currentTypeData = {}
        if (typeCode === 'virtual') {
            currentTypeData = {
                mainColor: '#FFB74D',
                bgColor: 'rgba(255,111,0, 0.1)',
                name: '虚拟商品',
            }
        }
        if (typeCode === 'deposit') {
            currentTypeData = {
                mainColor: '#FFB74D',
                bgColor: 'rgba(205, 51,0, 0.1)',
                name: '定金商品',
            }
        }
        if (typeCode === 'logistics') {
            currentTypeData = {
                mainColor: "#ff6f00",
                bgColor: 'rgba(255,111,0, 0.1)',
                name: '物流商品',
            }
            if (addressType === 'merchant') {
                currentTypeData = {
                    mainColor: global_mainColor.mainColor,
                    bgColor: 'rgba(47,149,251, 0.1)',
                    name: '到店商品',
                }
            }
        }
        if (typeCode === 'service') {
            currentTypeData = {
                mainColor: global_mainColor.mainColor,
                bgColor: 'rgba(47,149,251, 0.1)',
                name: '到店商品',
            }
        }
        return <View style={[styles.editLine, pageStyles.statusBox, {backgroundColor: currentTypeData.bgColor}]}>
            <TextView style={{
                fontSize: 10,
                color: currentTypeData.mainColor,
                marginRight: 4,
                marginLeft: 2
            }}>{currentTypeData.name}</TextView>
        </View>
    }
}

const mainColor = global_mainColor.mainColor
const pageStyles = StyleSheet.create({
    imgBox: {
        width: Display.w1(90),
        height: Display.w1(90),
        borderRadius: 4,
        backgroundColor: "#eeeeee"
    },
    defaultButtonBox: {
        width: Display.w1(80),
        height: Display.w1(28),
        marginLeft: Display.w1(20),
        borderRadius: Display.w1(14),
    },
    minorButtonBox: {
        borderWidth: 1,
        borderColor: "#a0a0a0"
    },
    mainButtonBox: {
        backgroundColor: mainColor
    },
    mainFont: {
        fontSize: 12,
        color: 'white'
    },
    minorFont: {
        fontSize: 12,
        color: '#a0a0a0'
    },
    statusBox: {borderRadius: 4},
    strStatusBox: {
        backgroundColor: 'rgba(10, 10, 10, 0.6)',
        borderRadius: 4,
        width: Display.w1(90),
        height: Display.w1(90)
    },
    // 货源是否下架
    produceStrStatusBox: {
        height: Display.w1(14),
        borderRadius: Display.w1(6),
        paddingHorizontal: Display.w1(4),
        backgroundColor: '#948C8B',
        marginTop: Display.w1(10)
    },
    produceStrStatusFont: {
        fontSize: 10,
        color: 'white',
        lineHeight: Display.w1(14)
    },
    strStatusFont: {fontSize: 16, color: '#fff'},
    // 价格或者价格区间
    priceBefondFont: {
        fontSize: 14,
        color: '#ff6f00',
        marginRight: Display.w1(6),
        marginBottom: Display.w1(2)
    },
    priceIconFont: {fontSize: 12, color: '#ff6f00'},
    priceValueFont: {fontSize: 16, color: '#ff6f00', marginLeft: 2},
    typeCodeNameBox: {
        borderRadius: 4,
        borderWidth: 1,
        borderColor: '#ff6f00',
        marginLeft: Display.w1(4),
        paddingHorizontal: Display.w1(4),
    },
    typeFont: {fontSize: 10, color: '#ff6f00'},
    goodNameBox: {fontSize: 14, color: "#37424D", width: Display.w1(215), lineHeight: Display.w1(20)}

})
