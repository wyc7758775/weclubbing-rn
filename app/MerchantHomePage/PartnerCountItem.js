/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Image, View} from "react-native";
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "../component/TextView";
import {getCountByParentUser} from "../card/detail/apis";
import WrapComponent from "../component/wrap-component/WrapComponent";

class PartnerCountItem extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            countParent:"1-20"
        }
    }

    static defaultProps = {
        data:null,
        isPartner:-1,
    };

    props : {
        data:any,
        isPartner:PropTypes.number,
    };

    componentDidMount(): void {
        this.apiGetCountByParentUser();
    }

    // 4、获取旗下精英人数
    apiGetCountByParentUser  = async () => {
        if(this.props.data){
            let params = {
                merchantCode: this.props.data.code,
                userId: this.props.data.userId,
            }
            const data = await getCountByParentUser(params)
            if(data){
                this.setState({ countParent: data })
            }

            // getCountByParentUser(params, (status, resultCode, message, data) => {
            //     if(data !=null && data != undefined){
            //         this.setState({
            //
            //         })
            //     }
            // })
        }

    }

    backgroudImage = () =>{
        let flagUrl = require('../card/detail/images/icon_flag_blue.png');
        if(this.props.data){
            if(this.props.data.ultimate != null && this.props.data.ultimate !=undefined && this.props.data.ultimate == 1){
                flagUrl = require('../card/detail/images/icon_flag_black.png')
            }else if(this.props.data.channel != null && this.props.data.channel !=undefined && this.props.data.channel == 1){
                flagUrl = require('../card/detail/images/icon_flag_yellow.png')
            }else{
                flagUrl = require('../card/detail/images/icon_flag_blue.png')
            }
        }
        return flagUrl;
    }

    backgroudColor = () =>{
        let partnerNumberColor = '#CBE9FF' // 旗下精英人数
        if(this.props.data){
            if(this.props.data.ultimate != null && this.props.data.ultimate !=undefined && this.props.data.ultimate == 1){
                partnerNumberColor = '#F1DCAF';
            }else if(this.props.data.channel != null && this.props.data.channel !=undefined && this.props.data.channel == 1){
                partnerNumberColor = '#F1DCAF'
            }else{
                partnerNumberColor = '#CBE9FF'
            }
        }
        return partnerNumberColor;
    }

    render() {

        let flagUrl = this.backgroudImage();
        let partnerNumberColor = this.backgroudColor();

        let countParent = this.state.countParent;
        if(this.state.countParent <= 20  && this.props.isPartner!= null && this.props.isPartner != undefined && this.props.isPartner < 0){
            countParent = "1-20"
        }
        return (
            <View
                style={[
                    styles.between, styles.line, styles.middle,
                    {
                        backgroundColor: '#ffffff',
                        marginTop:Display.w1(12),
                        width: Display.w1(345),
                        height: Display.w1(48),
                        marginLeft: Display.w1(15), marginRight: Display.w1(15),
                        paddingHorizontal: Display.w1(12),
                        borderTopRightRadius: 12, borderTopLeftRadius: 12
                    },{ borderBottomRightRadius: 12, borderBottomLeftRadius: 12 }]}>
                <View style={[styles.middle, styles.line]}>
                    <Image style={{ resizeMode: "contain", width: Display.w1(26), height: Display.w1(26), marginRight: Display.w1(15) }} source={flagUrl}></Image>
                    <TextView style={{ fontSize: 14, color: '#323232' }}>
                        旗下精英
                    </TextView>
                </View>
                <View style={[styles.middle, styles.relative, { minWidth: Display.w1(50), height: Display.w1(22) }]}>
                    <View style={[styles.line, styles.middle, styles.absolute, { zIndex: 10, top: 0, }]}>
                        <TextView style={{ color: '#323232', fontSize: 18 }}>{countParent}</TextView>
                        <TextView style={{ color: '#323232', fontSize: 10 }}>人</TextView>
                    </View>
                    <View style={[{ backgroundColor: partnerNumberColor, width: Display.w1(40), height: Display.w1(8), bottom: 0, zIndex: 9 }, styles.absolute]}></View>
                </View>
            </View>
        );
    }
}
export default WrapComponent(PartnerCountItem);