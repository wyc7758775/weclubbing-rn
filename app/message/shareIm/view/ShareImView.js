import React, {PureComponent} from "react";
import {
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import PropTypes from "prop-types";
import * as Display from "../../../core/Display";
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import api from "../../../core/api";
import ImageCache from "../../../component/ImageCache";
import TextInput from "../../../component/textinput";
import imUtil from "../../../message/util/imUtil";
import util from "../../../core/util";


export default class ShareImView extends PureComponent {
    constructor(props) {
        super(props);

        this.state = {
            contentText:''
        };
    }
    render() {
        const { data, cancelShow, clickOnSend, contentData, keyBoardHeight } = this.props;
        let viewWidth = Display.w1(280);
        let sessionName = data && data.merchantName ? data.merchantName : data.nickname ? data.nickname : '';
        let headimg = data && data.headimg ? data.headimg : '';
        let shareTitle = contentData && contentData.titleString ? contentData.titleString : '';
        let shareImage = imUtil.showShowImageUrl(contentData);
        let mp4Url = imUtil.showShowImageUrlMp4(contentData);
        return(
            <View style={[{width:viewWidth,minHeight:Display.w1(316),maxHeight:Display.w1(400),backgroundColor:'#ffffff',borderRadius:12,paddingLeft: Display.w1(16),paddingRight: Display.w1(16),paddingTop: Display.w1(16),marginBottom:keyBoardHeight > 0 ? 200:0}]}>
                <TextView style={{color:'#000000', fontSize:16}}>发送给：</TextView>
                <View style={[styles.line,styles.middle,{marginTop: Display.w1(8)}]}>
                    <ImageCache width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(headimg)} borderRadius={5}/>
                    <TextView style={[{maxWidth: Display.w1(180),fontSize:16,color:'#323232',marginLeft:Display.w1(10)}]} numberOfLines={1}>{sessionName}</TextView>
                </View>
                {/*<View style={{width:Display.w1(230),marginTop: Display.w1(10), height:1,backgroundColor:'#EEEEEE'}}></View>*/}
                <View style={[styles.centerView,{width:Display.w1(230),marginTop: Display.w1(12)}]}>
                    <View style={[{width:Display.w1(142),height:Display.w1(134),borderWidth:0.5,borderColor:'#e3e3e3',borderRadius:4,padding: Display.w1(5)}]}>
                        {
                            shareTitle != '' ?
                                <TextView style={{color:'#323232', fontSize:10,marginTop: Display.w1(5)}} numberOfLines={1}>{shareTitle}</TextView> : null
                        }

                        <View style={[styles.centerView,{marginTop: Display.w1(5)}]}>
                            <ImageCache width={Display.w1(130)} height={Display.w1(100)} source={api.toSource(shareImage)}/>
                            {
                                util.isVideo(mp4Url) ?
                                    <View style={[styles.absolute]}>
                                        <Image style={{width:Display.w1(60),height:Display.w1(60)}} source={require("../../../img/merchant/videoDefault.png")} ></Image>
                                    </View> : null
                            }
                        </View>
                    </View>
                </View>
                <TextInput
                    style={[styles.flex,{minHeight:Display.w1(28),maxHeight:120,marginTop:12,marginBottom:5, padding: 0,paddingTop:Platform.OS === "ios" ? 5:0,paddingBottom:0, paddingLeft:2,
                       borderRadius: 4,backgroundColor:'#F6F6F6'}]}
                    placeholder="  你想说什么"
                    maxLength={700}
                    textAlignVertical={'center'}
                    value={this.state.contentText}
                    onChangeText={(text) => {
                        this.setState({contentText:text});
                    }}
                    onBlur={(text) => {

                    }}
                    onFocus={(text) => {

                    }}
                    multiline={true}
                    blurOnSubmit={false}
                />
                <View style={styles.flex}></View>
                <View style={{width:Display.w1(248), height:1,backgroundColor:'#EEEEEE',marginTop: Display.w1(5)}}></View>
                <View style={[styles.line, styles.centerView]}>
                    <TouchableOpacity style={[styles.centerView, {width:viewWidth / 2, height:Display.w1(44)}]} onPress={cancelShow}>
                        <TextView style={{color:'#808080', fontSize:14}}>忽略</TextView>
                    </TouchableOpacity>
                    <View style={{width:1, height:Display.w1(20),backgroundColor:'#EEEEEE'}}></View>
                    <TouchableOpacity style={[styles.centerView, {width:viewWidth / 2, height:Display.w1(44)}]} onPress={()=>{clickOnSend && clickOnSend(this.state.contentText)}}>
                        <TextView style={{color:global_mainColor.mainColor, fontSize:14}}>发送</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
}
ShareImView.propTypes = {
    data:PropTypes.object,
    keyBoardHeight:PropTypes.number,
    contentData:PropTypes.object,
    cancelShow:PropTypes.func,
    clickOnSend:PropTypes.func,

}
ShareImView.defaultProps = {
    data:null,
    keyBoardHeight:0,
    cancelShow:null,
    clickOnSend:null,
    contentData:null,
}
