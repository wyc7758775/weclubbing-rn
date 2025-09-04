import React, {Component} from 'react'
import {
    View,
    ScrollView,
    StyleSheet,
    Image,
    TouchableOpacity,
    Platform
} from 'react-native'
import Display from "../../../core/Display";
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import util from "../../../core/util";

const Other = ({data}) => {
    const { navRouter  } = data
    return (
        <View style={[curStyle.box, styles.centerView]}>
            <ContentView navRouter={navRouter}/>
        </View>
    )
}

const ContentView = ({ navRouter }) => {
    return (
        <View style={curStyle.contentBox}>
            <TitleView/>
            <ButtonView navRouter={navRouter}/>
        </View>
    )
}

const TitleView = () => {
    return (
        <View>
            <TextView style={curStyle.nameFont}>
                辅助功能
            </TextView>
        </View>
    )
}

const ButtonView = ({navRouter}) => {
    let array = [];
    if(Platform.OS === 'android'){
        array = [
            // {
            //     name: '业务管理',
            //     icon:  <Image style={curStyle.icoBox} source={require('../../img/workbench/icon_manage_gray_24px.png')} />,
            //     key: 'BusinessClients'
            // },
            {
                name: '收货地址',
                icon:  <Image style={curStyle.icoBox} source={require('../../../img/workbench/icon_update_gray_24px.png')} />,
                key: 'MineAddress'
            }, {
                name: '版本更新',
                icon: <Image style={curStyle.icoBox} source={require('../../../img/workbench/icon_address_gray_24px.png')} />,
                key: 'VersionUpdate'
            }, {
                name: '分享APP',
                icon: <Image style={curStyle.icoBox} source={require('../../../img/workbench/icon_share_gray_24px.png')} />,
                key: 'ShareAppDowload'
            }
        ]
    }else {
        array = [
            {
                name: '收货地址',
                icon:  <Image style={curStyle.icoBox} source={require('../../../img/workbench/icon_update_gray_24px.png')} />,
                key: 'MineAddress'
            },{
                name: '分享APP',
                icon: <Image style={curStyle.icoBox} source={require('../../../img/workbench/icon_share_gray_24px.png')} />,
                key: 'ShareAppDowload'
            }
        ]
    }

    return (
        <View style={[curStyle.buttonCard, styles.line]}>
            {
                array.map((item, index) => {
                    return (
                        <TouchableOpacity
                            key={index}
                            style={curStyle.buttonBox}
                            onPress={() => {
                                navRouter({key: item.key})
                            }}>
                            { item.icon }
                            <TextView style={curStyle.buttonFont}>
                                { item.name }
                            </TextView>
                        </TouchableOpacity>
                    )
                })
            }
        </View>
    )
}

export default Other
const curStyle = StyleSheet.create({
    box: {
        backgroundColor: 'rgb(248, 248, 248)',
        paddingTop: Display.w1(12),
        paddingBottom: Display.w1(24)
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#37424D',
        fontWeight: '600',
        marginBottom: Display.w1(21)
    },
    contentBox: {
        backgroundColor: 'white',
        borderRadius: Display.w1(12),
        padding: Display.w1(16),
        width: Display.w1(343),
    },
    icoBox: {
        width:Display.w1(26),height:Display.w1(26)
    },
    buttonCard: {
        justifyContent: 'space-around'
    },
    buttonBox: {
        alignItems: 'center',
        justifyContent: 'center'
    },
    buttonFont: {
        fontSize: util.displayFontSizeLock(11),
        color: '#37424D',
        marginTop: Display.w1(5)
    }
})
