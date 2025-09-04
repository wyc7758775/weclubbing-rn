import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image, DeviceEventEmitter
} from 'react-native'
import PropTypes from 'prop-types'
import Display from "../../../../core/Display"
import styles from "../../../../core/styles";
import TextView from "../../../../component/TextView";
import NavView from "../../../../core/NavView";
import Divider from "../../../../component/Divider";
import CarroSelect from "../../components/CarroSelect"
import press from "../../../../core/press";


/**
 * 这里也需要通过ref来获取运费模版的值
 */
export default class FreightTemplate extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            bFreeShip: true,
            logisticstempleData: null
        }
    }

    static defaultProps = {
        merchantData: null
    }

    props: {
        merchantData: PropTypes.object
    }

    deleteTemplateView = () => {
        return (
            <TouchableOpacity
                style={{ marginLeft: Display.w1(10) }}
                onPress={press.onPress(this.selectLogisticstemple, null)}>
                <TextView style={{ fontSize: 14, color: '#ff130b' }}
                    ellipsizeMode={"tail"}>（删除）</TextView>
            </TouchableOpacity>
        )
    }

    render() {
        const { logisticstempleData } = this.state
        const leftView = 
            <TouchableOpacity style={{ marginLeft: Display.w1(10) }}
                onPress={press.onPress(this.selectLogisticstemple, null)}>
                <TextView style={{ fontSize: 14, color: '#ff130b' }}
                    ellipsizeMode={"tail"}>（删除）</TextView>
            </TouchableOpacity> 
        return (
            <View>
                <CarroSelect
                    leftView={leftView}
                    name={'选择运费模版'}
                    inputType={'line'}
                    nameStyle={{color: '#ff130b'}}
                    value={logisticstempleData && logisticstempleData.name || '默认包邮'}
                    onPress={() => this.navSelectLogisticstemple()} />
                {/* <TouchableOpacity
                    style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}
                    onPress={press.onPress(() => this.navSelectLogisticstemple())}
                >
                    <TextView style={{ fontSize: 16, color: '#ff130b' }}>选择运费模板</TextView>
                    {
                        this.state.logisticstempleData ?
                            <TouchableOpacity style={{ marginLeft: Display.w1(10) }}
                                onPress={press.onPress(this.selectLogisticstemple, null)}>
                                <TextView style={{ fontSize: 14, color: '#ff130b' }}
                                    ellipsizeMode={"tail"}>（删除）</TextView>
                            </TouchableOpacity>
                            :
                            <TextView
                                style={{
                                    fontSize: 12,
                                    color: '#a0a0a0',
                                    width: Display.w1(235),
                                    marginLeft: Display.w1(5),
                                    textAlign: 'right'
                                }}>默认包邮</TextView>
                    }
                    <View style={styles.flex} />
                    {
                        this.state.logisticstempleData ?
                            <TextView style={{
                                fontSize: 14,
                                color: '#323232',
                                textAlign: 'right',
                                width: Display.w1(150),
                                marginRight: Display.w1(15)
                            }} ellipsizeMode={"tail"} numberOfLines={1}>{this.state.logisticstempleData.name}</TextView>
                            : null
                    }
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'} />
                </TouchableOpacity> */}
            </View>

        )
    }

    navSelectLogisticstemple = () => {
        const { merchantData } = this.props
        this.openView('FreightList', {
            itemOnPress: this.selectLogisticstemple,
            merchantData: merchantData
        })
    }
    /**
     * 
     * @param {运费模版} data 
     */
    selectLogisticstemple = (data) => {
        console.log(data)
        if (!data) return
        this.setState({
            logisticstempleData: data
        }, () => {
            DeviceEventEmitter.emit("listenLogisticsTemplate", data)
        })
        return
        if (data) {
            if (data && data.chargeType == 1) {
                this.weightString = '重量'
                this.weightUnitString = '份/kg'
                this.currentWeightType = 1
            } else if (data && data.chargeType == 2) {
                this.weightString = '件数'
                this.weightUnitString = '件'
                this.currentWeightType = 2
            }
            // 如果重新选择有所改变
            if (this.state.logisticstempleData && this.state.logisticstempleData.code !== data.code) {
                if (data.chargeType == 2) {
                    for (var i = 0; i < this.state.skuArr.length; i++) {
                        this.state.skuArr[i].weight = '1'
                    }
                    this.setState({ weight: '1' })
                } else if (data.chargeType == 1) {
                    for (var i = 0; i < this.state.skuArr.length; i++) {
                        this.state.skuArr[i].weight = null
                    }
                    this.setState({ weight: '' })
                }
            }
            // 选择成功就将焦点聚集到输入框中
            this.setState({ logisticstempleData: data }, () => {
                if (this.weightSpecRef) {
                    this.weightSpecRef.setFocus()
                }
            })
            // 物流模板中的包邮区域列表（省） 当代理商选择到店商品时，需要代理商填收货地址，收货地址中的省份code在包邮区域列表中（freeShippAreaList）则可以发活动，反之不能发活动
            // 旧数据没有物流模板的都是包邮，可以发活动
            api.logisics_detail_info(data.code,
                (status, resultCode, message, data) => {
                    if (data) {
                        this.setState({ freeShippAreaList: data.freeShippAreaList })
                    }
                },
                (status, resultCode, message, data) => {
                    this.setState({ logisticstempleData: null, weight: '', freeShippAreaList: [] })
                    Toast.show('获取物流模板信息失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                },
            )
        } else {
            this.weightString = ''
            this.weightUnitString = ''
            for (var i = 0; i < this.state.skuArr.length; i++) {
                if (this.state.skuArr[i].weight) {
                    this.state.skuArr[i].weight = null
                }
            }
            this.setState({ logisticstempleData: null, weight: '' })
        }
    }

}

const curStyles = StyleSheet.create({

})
