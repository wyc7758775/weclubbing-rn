import React from 'react'
import PropTypes from 'prop-types';

import {
    View,
    Dimensions,
    Image,
    TouchableOpacity,
} from "react-native"

import NavView from "../core/NavView"
import styles from "../core/styles"
import api from "../core/api"
import Display from "../core/Display"
import TextView from "../component/TextView";
import MemberCardDetail from "./MemberCardDetail";
import CardRemarksStyle from "./CardRemarksStyle";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import Toast from "react-native-root-toast";

const screenW = Dimensions.get('window').width

class MemberCardListItem extends NavView {

    constructor(props) {
        super(props)
    }

    static defaultProps = {
        data:null,
        marginLeft:Display.w1(16),
        marginTop:Display.w1(12),
    }

    props : {
        data:any,
        marginLeft:PropTypes.number,
        marginTop:PropTypes.number,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    openDetail = () => {
        if (this.props.data && this.props.data.notSupportVip == 1) {
            Toast.show("当前商家暂不支持使用会员系统", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }else {
            this.openView('MemberCardDetail', {data:this.props.data});
        }
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        let data = this.props.data;
        let color = '#fff';
        if (CardRemarksStyle[data.remarks]) {
            color = CardRemarksStyle[data.remarks].color;
        }

        return (
            <TouchableOpacity style={{
                marginLeft: this.props.marginLeft,
                marginTop: this.props.marginTop,
                paddingLeft:Display.w1(16) ,
                width: Display.w1(343),
                height: Display.w1(88),
                borderRadius: 8,
                overflow: 'hidden'
            }} onPress={this.openDetail} activeOpacity={0.9}>
                {
                    data.mainImg ?
                        <Image style={[styles.absolute, {width:Display.w1(343), height:Display.w1(88), resizeMode:'contain', borderRadius:8}]} source={api.toSource(data.mainImg)}/>
                        :null
                }
                <View style={[styles.editLine, {height:'100%'}]}>
                    {
                        data.headImg ?
                            <Image style={{width:Display.w1(40), height:Display.w1(40), borderWidth:1, borderColor:'#FFFFFF', borderRadius:Display.w1(20), marginRight:Display.w1(12)}} source={api.toSource(data.headImg)}/>
                            :null
                    }
                    <TextView style={{fontSize:14, color:color, maxWidth:Display.w1(266), fontWeight:'500'}}>{data.name}</TextView>
                </View>
                {/*<View style={[styles.editLine, styles.absolute, {bottom:0, left:0, height:Display.w1(24), width:'100%'}]}>*/}
                    {/*<View style={[styles.absolute, {backgroundColor:'#4D4D4D', width:Display.w1(343), height:'100%', opacity:0.3}]}/>*/}
                    {/*<View style={[styles.centerView, {flex:1}]}>*/}
                        {/*<TextView style={{fontSize:11, color:'#fff'}}>积分{data.integral}</TextView>*/}
                    {/*</View>*/}
                    {/*<View style={[styles.centerView, {flex:1}]}>*/}
                        {/*<TextView style={{fontSize:11, color:'#fff'}}>成长值{data.growthValue}</TextView>*/}
                    {/*</View>*/}
                    {/*<View style={[styles.centerView, {flex:1}]}>*/}
                        {/*<TextView style={{fontSize:11, color:'#fff'}}>预充值{data.balanceYuan}</TextView>*/}
                    {/*</View>*/}
                {/*</View>*/}
            </TouchableOpacity>
        )
    }
}

export default MemberCardListItem;
