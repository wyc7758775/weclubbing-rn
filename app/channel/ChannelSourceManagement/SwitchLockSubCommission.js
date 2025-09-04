import React from 'react'
import { View } from 'react-native'
import Display from '../../core/Display'

import CSwitch from '../../pages/MerchantManage/components/CSwitch'
import {CopartnerSpeInputArr} from '../../pages/MerchantManage/components/ComponentByGoodManage'
import TextView from '../../component/TextView'

export const SwitchLockSubCommission = (props) => {
    const {
        value, onCheckChangeListener, isShowBottom = false,
        inreward_bonus = 0, manager_bonus = 0, getInrewardBouns = () => {}, getManagerBouns = () => {}
    } = props

    const InrewardProps = {
        inreward_bonus, manager_bonus, getInrewardBouns, getManagerBouns
    }

    return (
        <React.Fragment>
            <CSwitch name={'锁定分佣金额'} value={value} onCheckChangeListener={onCheckChangeListener} />
            {
                isShowBottom ?
                <React.Fragment>
                    <TextView style={{fontSize: 13, color: 'red', width: Display.w1(343), paddingHorizontal: Display.w1(16)}}>
                        开启锁定分佣后，分店代理该货源后一键发布的名片商城玩法的零售价会被锁定
                    </TextView>
                    <InrewardView {...InrewardProps}/>
                </React.Fragment>
                     :  <TextView style={{fontSize: 13, color: 'red', width: Display.w1(343), paddingHorizontal: Display.w1(16)}}>
                     开启锁定分佣后，分店代理该货源后一键发布的名片商城玩法的零售价会被锁定
                 </TextView>
            }
        </React.Fragment>
    )
}

export const InrewardView = (props) => {
    const { inreward_bonus = 0, manager_bonus = 0, getInrewardBouns, getManagerBouns } = props

    return (
        <View
            style={{
                width: '100%',
                marginTop: Display.w1(12),
                marginBottom: Display.w1(15),
                paddingHorizontal: Display.w1(16),
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
            }}>
            <CopartnerSpeInputArr
                name={'共享合伙人'}
                placeholderval={'佣金金额'}
                value={inreward_bonus}
                width={160}
                pressOnChangeText={getInrewardBouns}
                index={0}
            />
            <CopartnerSpeInputArr
                name={'事业合伙人'}
                index={1}
                width={160}
                placeholderval={'佣金金额'}
                value={manager_bonus}
                pressOnChangeText={getManagerBouns}
            />
        </View>
    )
}
