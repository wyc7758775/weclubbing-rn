import React,{ Component} from 'react'
import PropTypes from 'prop-types'
import {
    StyleSheet,
    View,
    Image,
    TouchableOpacity, PanResponder,
} from 'react-native'
import styles from "../../../core/styles"
import * as Display from "../../../core/Display"
import TextView from "../../TextView"

export default class ButtonMain extends Component {
    constructor(props) {
        super(props)
        this.state = {
            menusArray: [
                {
                    name: '名片商城',
                    imageView: <Image style={curStyle.imgBox} source={ require('../../../img/huanxinIM/storeIcon.png')} />,
                    id: 'clerkShop'
                },
                {
                    name: '海报',
                    imageView: <Image style={curStyle.imgBox} source={ require('../../../img/huanxinIM/sharePoster.png')} />,
                    id: 'poster'
                },
                {
                    name: '微信',
                    imageView: <Image style={curStyle.imgBox} source={ require('../../../img/huanxinIM/share_wechat.png')} />,
                    id: 'Friend'
                }, {
                    name: '朋友圈',
                    imageView: <Image style={curStyle.imgBox} source={ require('../../../img/merchant/pengyouquan.png')} />,
                    id: 'PYQ'
                }, {
                    name: '链接',
                    imageView: <Image style={curStyle.imgBox} source={ require('../../../img/merchant/share_link.png')} />,
                    id: 'Url'
                }, {
                    name: '短信',
                    imageView: <Image style={curStyle.imgBox} source={ require('../../../img/merchant/messege.png')} />,
                    id: 'message'
                },
                {
                    name: '企业群',
                    imageView: <Image style={curStyle.imgBox} source={ require('../images/share_chat.png')} />,
                    id: 'IM'
                },
            ],
            tempMenus: [
               '名片商城', '海报', '微信', '朋友圈', '链接', '短信', '企业群'
            ]
        }
    }
    static props = {
        mainHandle: PropTypes.func,
        cancleHandle: PropTypes.func,
        bottomArray: PropTypes.array
    }
    render () {
        const { menusArray, tempMenus } = this.state
        const { bottomArray } = this.props
        let tempBottomArray = bottomArray
        if (!this.props.tempHiddenGround) {
            tempBottomArray.push('企业群')
        }

        let currentRealMenus = []
        for (let i = 0; i < tempMenus.length; i++) {
            let tempIndex = tempBottomArray.indexOf(tempMenus[i])
            if (tempIndex !== -1) {
                currentRealMenus.push(menusArray[i])
            }
        }
        return (
            <View style={[styles.line, styles.middle, curStyle.card]}>
                {
                    currentRealMenus.map((item, index) => {
                       return this.renderItemView(item, index)
                    })
                }
            </View>
        )
    }
    renderItemView = (
        {
            name = '分享',
            imageView,
            id
        }, index) => {
        const { mainHandle } = this.props

        const panResponder = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                mainHandle(id)
            }
        });

        return (
            <View {...panResponder.panHandlers} activeOpacity={0.2} style={[curStyle.itemBox, styles.center, styles.middle]} key={index}>
                <View style={[styles.centerView]}>
                    { imageView }
                    <TextView style={curStyle.nameFont}>
                        { name }
                    </TextView>
                </View>
            </View>
        )
    }

}
const curStyle = StyleSheet.create({
    card: {
        backgroundColor:'#ffffff',
        flexWrap: 'wrap',
        marginTop: Display.w1(16),
        marginBottom: Display.w1(16)
    },
    itemBox: {
        marginBottom: Display.w1(16),
        width: Display.w1(85)
    },
    imgBox: {
        resizeMode:'contain',width:Display.w1(28), height:Display.w1(28)
    },
    nameFont: {
        fontSize:12, marginTop: 5, color: '#808080'
    },
})
