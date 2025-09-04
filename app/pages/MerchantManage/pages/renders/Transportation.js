import React, {Component} from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image
} from 'react-native'
import Display from "../../../../core/Display"
import styles from "../../../../core/styles";
import TextView from "../../../../component/TextView";
import SelectMineReceiveAddressView from "../../../../group/SelectMineReceiveAddressView";
import NavView from "../../../../core/NavView";
import Divider from "../../../../component/Divider";
import CarroSelect from "../../components/CarroSelect";


export default class Transprtamtopm extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            addr: '广西庄主自治区南宁市良庆区五象大道399号令偶感国际2号楼2020室',
            bFreeShip: true
        }
    }

    static defaultProps = {
    }

    props: {

    }

    titleView() {
        const { bFreeShip } = this.state
        return (
            <View style={[styles.line, styles.middle, curStyles.titleBox]}>
                <TextView style={curStyles.titleFont}>自提地址</TextView>
                {
                    !bFreeShip ?
                        <TextView style={curStyles.warnFreeFont}>当前提货地址不包邮或无法配送，无法发布到店商品</TextView>
                        : null
                }
            </View>
        )
    }

    render() {
        const { addr } = this.state
        return (
            <View>
                {this.titleView()}
                <SelectMineReceiveAddressView ref={(ref) => {
                    this.props.addressRef(ref)
                    this.receiveAddressRdf = ref
                }} addressCallBack={this.addressViewCallBack}/>
                <Divider background={'#eeeeee'}/>
                <CarroSelect valueStyles={{fontSize: 12, color: '#a0a0a0', width: Display.w1(230)}} name={'到店导航定位'} inputType={'line'} value={addr} onPress={this.navLocationSelect}/>
            </View>
        )
    }
    // data active
    judgeFreeShip = () => {
        let bFreeShipp = true
        if (this.receiveAddressRdf) {
            var addressData = this.receiveAddressRdf.backAddress()
            if (addressData) {
                let provinceCode = addressData.provinceCode;
                bFreeShipp = this.canFreeShippFromLogistictemp(provinceCode);
                this.setState({
                    bFreeShipp: bFreeShipp
                })
            }
        }
    }
    // 是否可以包邮（根据物流模板）
    canFreeShippFromLogistictemp = (provinceCode) => {
        if (!this.state.logisticstempleData) {
            return true;
        }

        for (var i = 0; i < this.state.freeShippAreaList.length; i++) {
            if (provinceCode == this.state.freeShippAreaList[i].provinceCode) {
                return true;
            }
        }
        return false;
    }
    // router
    navLocationSelect = () => {
        this.openView('LocationSelect', {
            selectEvent: 'locationSelect',
            location: this.state.location
        });
    }

}

const curStyles = StyleSheet.create({
    titleBox: {
        marginLeft: Display.w1(15),
        marginTop: Display.w1(10)
    },
    titleFont: {
        fontSize: 16, color: '#323232'
    },
    warnFreeFont: {
        fontSize: 12,
        color: '#FF130B',
        marginLeft: Display.w1(10)
    }
})
