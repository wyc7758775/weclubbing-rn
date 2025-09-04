import React,{ Component} from 'react'
import PropTypes from 'prop-types'
import {
    StyleSheet,
    View,
    Image,
} from 'react-native'
import styles from "../../../core/styles"
import Display from "../../../core/Display"
import TextView from "../../TextView"
import api from "../../../core/api"
import util from "../../../core/util";
import ImageCache from "../../ImageCache";

export default class MerchantCover extends Component {
    constructor(props) {
        super(props)
        this.state = {
        }
    }
    props: {
        data: PropTypes.object,
        ref: PropTypes.any
    }
    render () {
        return (
            <View style={[styles.absolute, styles.middle, styles.center, {bottom:-600, backgroundColor:'#ffffff'}]}>
                { this.renderMerchant() }
            </View>
        )
    }
    renderMerchant = () => {
        if (!this.props.data) {
            return null;
        }
        var fileImg = "";
        if (this.props.data && this.props.data.headimg && this.props.data.headimg.length>0) {
            fileImg =this.props.data.headimg;
        }

        if(this.props.imgUrl && this.props.imgUrl !=""){
            fileImg =this.props.imgUrl;
        }
        var merchantName = "";
        if(this.props.data && this.props.data.name){
            merchantName  = this.props.data.name;
        }

        if(this.props.data && this.props.data.shortName){
            merchantName  = this.props.data.shortName;
        }
        var addr = "";
        if(this.props.data && this.props.data.addr){
            addr = this.props.data.addr;
        }

        var hot = "";
        if(this.props.data && this.props.data.hot){
            hot = util.numChangeAuto(this.props.data.hot);
        }
        var rank = "";
        if(this.props.data.tagRank){
            rank = "本地行业排名"+this.props.data.tagRank;
        }

        var tagName = "";
        if(this.props.data && this.props.data.tagName){
            tagName = this.props.data.tagName;
        }
        return (
            <View ref={this.props.ref} style={[styles.center,styles.middle, curStyle.card]}>
                <ImageCache thumbnailRatio={1.2} onFinish={this.loadFinish} quality={100} width={Display.w1(250)} height={Display.w1(200)} style={curStyle.mainImg} source={api.toSource(fileImg)}/>
                <View style={[styles.absolute, curStyle.box]}>
                    <Image resizeMode={"stretch"} source ={require("../../../img/merchant/hyitem.png")} style={[styles.absolute, curStyle.bgImg]}/>
                    <View style={[styles.line,styles.middle,{paddingRight:Display.w1(2),paddingLeft:Display.w1(2)}]}>
                        <TextView style={[styles.fontWhiteTitle14,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242'}]}>{merchantName}</TextView>
                    </View>
                    <View style={[styles.line,styles.middle,{paddingRight:Display.w1(2),paddingLeft:Display.w1(2)}]}>
                        <TextView style={[styles.fontWhite10,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242'}]}>{tagName}</TextView>
                        <TextView style={[styles.fontWhite10,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242',paddingRight:Display.w1(3),paddingLeft:Display.w1(3)}]}>|</TextView>
                        <TextView style={[styles.fontWhite10,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242',marginLeft:Display.w1(3)}]}>热度{hot}</TextView>
                        <TextView style={[styles.fontWhite10,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242',marginLeft:Display.w1(3)}]}>{rank}</TextView>
                    </View>

                    <View style={{paddingRight:Display.w1(2),paddingLeft:Display.w1(2)}}>
                        <TextView numberOfLines={1} style={[styles.fontWhite10,{ textShadowOffset:{width:0.4, height:0.2},
                            textShadowColor:'#424242'}]}>{addr}</TextView>
                    </View>
                </View>
            </View>
        );
    }

}
const curStyle = StyleSheet.create({
    card: {
        backgroundColor:"#ffffff",width:Display.w1(250),height:Display.w1(200),marginLeft:Display.w1(2), marginRight:Display.w1(2), marginBottom:Display.w1(10)
    },
    box: {
        borderRadius:2,bottom:2,left:Display.w1(2),width:Display.w1(246)
    },
    mainImg: {
        borderRadius:3, resizeMode:'cover'
    },
    bgImg: {
        bottom:0,borderRadius:0,width:"100%",height:"100%"
    }
})
