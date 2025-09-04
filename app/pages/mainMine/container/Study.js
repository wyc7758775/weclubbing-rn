import React from 'react'
import {
    View, ScrollView, StyleSheet, Image, TouchableOpacity
} from 'react-native'
import Display from "../../../core/Display";
import styles from "../../../core/styles";
import ButtonImage from "../../../component/ButtonImage";
//import AnalyticsUtil from "../../../AnalyticsUtil";
import TextView from "../../../component/TextView";
import RedBadge from '../../../component/RedBadge'
import util from "../../../core/util";
import api from "../../../core/api";

const Study = ({ data }) => {
    const { promoter, navRouter, promotionWaitingBillCount, bShowPromoterTeamReward } = data
    return (
        <View style={[curStyle.box, styles.centerView]}>
            <ContentView promoter={promoter} navRouter={navRouter} bShowPromoterTeamReward={bShowPromoterTeamReward} promotionWaitingBillCount={promotionWaitingBillCount} />
        </View>
    )
}

const ContentView = ({ promoter, navRouter, promotionWaitingBillCount, bShowPromoterTeamReward }) => {
    let pending = api.d.merchant_pending;
    let incomeWait = api.d.merchant_incomeWait;
    let noPromoterRouter = 'MinePromoterApply';
    // 如果有收入则跳转到 PromoterEarnings
    if(parseFloat(pending)  || parseFloat(incomeWait)){
        noPromoterRouter = 'PromoterEarnings';
    }
    const array = [
        {
            name: '学习园地',
            proTitle: '带您了解我们',
            key: 'MineLearningGarden',
            recordNum: false,
            isHasReward: false,
            icon: <Image style={curStyle.iconImgBox}
                source={require("../images/study.png")} />
        }, {
            name: 'line'
        }, {
            name: promoter ? '推广管理' : '成为推广人',
            proTitle: '推荐入驻赚佣',
            key: promoter ? 'MinePromoter' : noPromoterRouter,
            recordNum: promotionWaitingBillCount,
            isHasReward: bShowPromoterTeamReward,
            icon: <Image style={curStyle.iconImgBox}
                source={require("../images/tuiguangren.png")} />
        },
    ]
    return (
        <View style={[curStyle.contentBox, styles.line]}>
            {
                array.map((item, index) => {

                    return item.name === 'line'? <View style={{width: Display.w1(1), height: Display.w1(16), backgroundColor: '#EEEEEE'}}></View>: (
                        <TouchableOpacity
                            key={index}
                            style={[styles.line, curStyle.ItemBox]}
                            onPress={() => {
                                navRouter({ key: item.key })
                            }}>
                            <View>
                                <TextView style={curStyle.nameFont}>{item.name}</TextView>
                                {
                                    item.isHasReward > 0 ?
                                        <View style={[curStyle.proTitleBox, { backgroundColor: item.isHasReward === 0? 'rgb(240, 248, 254)': 'white' }]}>
                                            <Image style={{ width: Display.w1(65), height: Display.w1(14), resizeMode: 'contain' }} source={require('../images/Promoter_reward.png')} />
                                        </View> :
                                        <View style={curStyle.proTitleBox}>
                                            <TextView style={curStyle.proTitleFont}>{item.proTitle}</TextView>
                                        </View>
                                }
                            </View>
                            {
                                item.icon
                            }
                            {
                                item.recordNum ?
                                    <RedBadge type={'circle'} count={1} propsStyles={{
                                        top: 0, right: Display.w1(83)
                                    }} /> : null
                            }
                        </TouchableOpacity>
                    )
                })
            }
        </View>
    )
}

export default Study
const curStyle = StyleSheet.create({
    box: {
        backgroundColor: 'rgb(248, 248, 248)',
        paddingTop: Display.w1(12)
    },
    contentBox: {
        backgroundColor: 'white',
        borderRadius: Display.w1(12),
        padding: Display.w1(16),
        width: Display.w1(343),
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    ItemBox: {
        justifyContent: 'space-between',
        width: Display.w1(145),
        alignItems: 'center'
    },
    proTitleBox: {

        borderRadius: Display.w1(8),
        // height: Display.w1(16),
        // paddingHorizontal: Display.w1(4),
        paddingRight: Display.w1(4),
        marginTop: Display.w1(2)
    },
    proTitleFont: {
        color: '#2E6DFF',
        fontSize: util.displayFontSizeLock(10),
        lineHeight: Display.w1(16),
        textAlign: 'left',
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#37424D',
        fontWeight: '600',
        textAlign: 'left'
    },
    iconImgBox: {
        width: Display.w1(40),
        height: Display.w1(40)
    }
})
