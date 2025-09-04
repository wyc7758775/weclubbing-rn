import React, {PureComponent} from 'react'
import {
    TouchableOpacity, StyleSheet, View, Image
} from 'react-native'
import PropTypes from 'prop-types';
import MerchantAddressView from "../../../merchantCheckin/moduleView/MerchantAddressView";
import styles from "../../../core/styles";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import TextInput from "../../../component/textinput";
import {screenW} from "../../../RealEstate/styles/comStyle";
import api from '../../../core/api'
import {filter365Name} from "../../../core/util";

export default class EditeMerchantInfo extends PureComponent {
    constructor(props) {
        super(props);
        this.state = {
            merchantName: filter365Name(this.props.data && this.props.data.merchantName || '')
        }
    }

    static props = {
        addressRef: PropTypes.any,
        getChangeMerchantText: PropTypes.func,

    }

    render() {
        if (this.props.data.merchantType !== '365') return null
        const currentAddr = {...api.d.merchantInfo, id: 0}
        // const currentAddr = { ...api.d.user, ...{addr: api.d.merchantInfo.addr || '', id: 0}}
        return <React.Fragment>
            <View style={[styles.middle, styles.line, {height: Display.w1(48),  paddingHorizontal: Display.w1(16)}]}>
                <TextView style={{fontSize: Display.w1(14), color: "#37424d"}}>企业名称</TextView>
                {/*<View style={styles.flex}/>*/}
                <TextInput placeholder="请输入企业名称" placeholderTextColor={"#a0a0a0"}
                           value={this.state.merchantName}
                           maxLength={20}
                           onChangeText={(text) => {
                               this.setState({
                                   merchantName: text
                               })
                               this.props.getChangeMerchantText(text)
                           }}
                           style={[{
                               textAlign: 'left',
                               width: Display.w1(240),
                               fontSize: 14,
                               color: '#37424d'
                           }]}
                />
            </View>
            <View style={{backgroundColor: "#eeeeee", height: 0.5, width: screenW - 30, paddingLeft: Display.w1(16)}}/>
            <MerchantAddressView
                data={currentAddr}
                ref={(ref) => {
                    if (ref) {
                        // this.addressRef = this.props.addressRef;
                        this.props.addressRef(ref)
                    }
                }}
            />
        </React.Fragment>;
    }
}