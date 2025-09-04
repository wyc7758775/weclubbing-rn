import React from 'react'
import {
    View,
    StyleSheet,
    TouchableOpacity,
} from 'react-native'
import {connect} from 'react-redux'

import TextView from "../../../component/TextView"
import ImageCache from "../../../component/ImageCache"

import Display from "../../../core/Display"
import styles from "../../../core/styles"
import api from '../../../core/api'

import util from "../../../core/util"
import contants from '../../../core/constant'
import ButtonImage from "../../../component/ButtonImage"

const UserInfo = ({data, SwitchModeReducer, MerchantInfoReducer}) => {
    const {
        headimg,
        nickName,
        phone,
        navRouter,
        browRecordCount,
        cartCount,
        vipCardCount,
        favoritesCount,
        isMerchantCheckIn
    } = data
    const isBusiness = SwitchModeReducer === contants.BUSINESS

    function getTextSytle() {
        const isHas = true

        return {
            nickNameFontColor: isHas ? '#ffffff' : '#000000',
            telFontColor: isHas ? '#ffffff' : '#A0A0A0'
        }
    }

    function NavRouters() {
        if (!isBusiness) {
            navRouter({key: 'MineProfile'})
        } else {
            if (api.d.user && api.d.user.merchantType === '365') {
                return
            }

            if (isMerchantCheckIn) {
                navRouter({key: 'MerchantInfoAuditEdit'})
            } else {
                navRouter({key: 'MineProfile'})
            }
        }
    }

    function ProfilePhotoView() {
        const {nickNameFontColor, telFontColor} = getTextSytle()
        const curHeadimg = isBusiness ? MerchantInfoReducer && isMerchantCheckIn && util.getMerchantInfoHeadimg(MerchantInfoReducer) || headimg : headimg

        const name = isBusiness ? MerchantInfoReducer && isMerchantCheckIn && MerchantInfoReducer.name || nickName : nickName

        const currentText = isBusiness ? MerchantInfoReducer && isMerchantCheckIn && MerchantInfoReducer.tagName || `Tel:${phone}` : `Tel:${phone}`

        return (
            <TouchableOpacity
                style={[styles.line, styles.middle, {marginLeft: Display.w1(8)}]}
                onPress={NavRouters}
            >
                <View style={curStyle.imageCacheBox}>
                    <ImageCache
                        source={curHeadimg}
                        thumbnailRatio={0.7}
                        width={Display.w1(56)}
                        height={Display.w1(56)}
                        borderRadius={12}/>
                </View>

                <View style={curStyle.infoBox}>
                    <TextView style={[styles.fontWhiteTitle16, {width: Display.w1(200), color: nickNameFontColor}]}>
                        {util.filter365Name(name)}
                    </TextView>
                    <TextView style={[curStyle.telFont, {color: telFontColor}]}>
                        {currentText}
                    </TextView>
                </View>
            </TouchableOpacity>
        )
    }

    function RightView() {
        return (
            <View style={[styles.line, styles.middle]}>
                <ButtonImage
                    tintColor={'white'}
                    margin={0} imageWidth={Display.w1(23)} imageHeight={Display.w1(23)}
                    image={require('../../../img/workbench/icon_service_24px.png')}
                    onPress={() => {
                        navRouter({key: 'ServiceIndex'})
                    }}
                />
                <ButtonImage tintColor={'white'} margin={14} imageWidth={Display.w1(23)} imageHeight={Display.w1(23)}
                             image={require('../../../img/workbench/icon_install_24px.png')}
                             onPress={() => {
                                 navRouter({key: 'Setting'})
                             }}
                />
            </View>
        )
    }

    function ProFileView() {
        return (
            <View style={[styles.line, styles.between, styles.middle]}>
                {ProfilePhotoView()}
                {RightView()}
            </View>
        )
    }

    function ButtonView() {
        if (SwitchModeReducer === contants.BUSINESS) return null
        const data = [
            {
                name: '我的收藏',
                num: favoritesCount,
                key: 'MyFavorite',
                params: {
                    typeTxt: 'collection'
                }
            },
            {
                name: '浏览记录',
                num: browRecordCount,
                key: 'MyBrowseRecordLists',
                params: {
                    typeTxt: 'browse'
                }
            }, {
                name: '购物车',
                num: cartCount,
                key: 'ShoppingCartList',
                params: {}
            },
            {
                name: '会员卡',
                num: vipCardCount,
                key: 'MemberCardList',
                params: {}
            },
        ]
        return (
            <View style={[styles.line, curStyle.buttonBox]}>
                {
                    data.map((item, index) => {
                        return (
                            <TouchableOpacity style={curStyle.buttonFontBox}
                                              onPress={() => navRouter({key: item.key, options: item.params})}
                                              key={index}>
                                <TextView style={curStyle.buttonNumFont}>{item.num}</TextView>
                                <TextView style={curStyle.buttonNameFont}>{item.name}</TextView>
                            </TouchableOpacity>
                        )
                    })
                }
            </View>
        )
    }

    return (
        <View style={curStyle.box}>
            {ProFileView()}
            {ButtonView()}
        </View>
    )
}


const mapStateToProps = (state) => {
    const {SwitchModeReducer, MerchantInfoReducer} = state
    return {
        SwitchModeReducer, MerchantInfoReducer
    }
}
export default connect(mapStateToProps)(UserInfo)


const curStyle = StyleSheet.create({
    rightBox: {
        height: Display.w1(44),
    },
    box: {
        paddingHorizontal: Display.w1(16),
        paddingTop: Display.w1(28),
        paddingBottom: Display.w1(12)
    },
    // 用户基本信息 
    infoBox: {
        marginLeft: Display.w1(12)
    },
    nickNameFont: {
        color: '#000000',
        fontWeight: '600'
    },
    telFont: {
        fontSize: util.displayFontSizeLock(12), color: '#FFFFFF',
        marginTop: Display.w1(4)
    },
    // 三个按钮
    buttonBox: {
        justifyContent: 'space-around',
        marginTop: Display.w1(20),
        marginBottom: Display.w1(16)
    },
    buttonFontBox: {
        justifyContent: 'center'
    },
    buttonNumFont: {
        fontSize: util.displayFontSizeLock(24),
        // color: '#37424D',
        color: '#fff',
        textAlign: 'center'
    },
    buttonNameFont: {
        fontSize: util.displayFontSizeLock(12),
        // color: '#808080',
        color: '#fff',
        marginTop: Display.w1(4),
        textAlign: 'center'
    },
    // enter
    posterBox: {
        width: 8,
        height: 8,
        top: Display.w1(8),
        right: Display.w1(8),
        position: 'absolute',
        borderRadius: 4,
    },
    enterStateImgBox: {
        marginLeft: Display.w1(15), resizeMode: 'contain', height: Display.w1(24)
    },
    // merchant Level
    merchantLevelImage: {resizeMode: 'contain', width: Display.w1(343), height: Display.w1(60)},
    imageCacheBox: {
        borderColor: '#fff',
        borderWidth: 1,
        borderRadius: 12
    }
})
