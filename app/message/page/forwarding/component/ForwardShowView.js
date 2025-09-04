import React, {PureComponent} from "react";
import {
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import * as Display from "../../../../core/Display";
import imUtil from "../../../util/imUtil";
import TextView from "../../../../component/TextView";
import styles from "../../../../core/styles";
import ImageCache from "../../../../component/ImageCache";
import api from "../../../../core/api";
import util from "../../../../core/util";
import TextInput from "../../../../component/textinput";
import PropTypes from "prop-types";

export default class ForwardShowView extends PureComponent {
    constructor(props) {
        super(props);

        this.state = {
            contentText:''
        };
    }

    imageArrView = (sessionList) => {
        let imageArr = sessionList;
        let headerArr = [];
        imageArr.map((item,index)=>{
            headerArr.push(
                <View key={'index'+index} style={[{marginLeft: 5, marginTop: Display.w1(4)}]}>
                    <ImageCache width={Display.w1(30)} height={Display.w1(30)} borderRadius={4} source={api.toSource(item.headimg)}/>
                </View>
            )
        })
        return headerArr;
    }


    render() {
        const { sessionList, popupData, cancelShow, clickOnSend, keyBoardHeight } = this.props;
        let viewWidth = Display.w1(280);
        let msgName = '';
        if (sessionList.length > 0 && sessionList[0]) {
           if (sessionList[0].groupId) {
               msgName = sessionList[0].name;
           } else {
               msgName = sessionList[0].merchantName ? sessionList[0].merchantName : sessionList[0].nickname ? sessionList[0].nickname : '';
           }
        }
        return(
            <View style={[{width:viewWidth,backgroundColor:'#ffffff',borderRadius:12,paddingLeft: Display.w1(16),paddingRight: Display.w1(16),paddingTop: Display.w1(16),marginBottom:keyBoardHeight > 0 ? 200:0}]}>
                <TextView style={{color:'#000000', fontSize:16}}>发送给：</TextView>
                <View style={[styles.line,styles.middle,{marginTop: Display.w1(8), flexWrap: 'wrap'}]}>
                    {sessionList.length > 0 ? this.imageArrView(sessionList) : null}
                    {sessionList.length == 1 ?
                        <TextView style={[{maxWidth: Display.w1(180),fontSize:16,color:'#323232',marginLeft:Display.w1(10)}]} numberOfLines={1}>{msgName}</TextView> : null
                    }
                    {/*<ImageCache width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(headimg)} borderRadius={5}/>*/}
                </View>
                {/*<View style={{width:Display.w1(230),marginTop: Display.w1(10), height:1,backgroundColor:'#EEEEEE'}}></View>*/}
                <View style={[styles.centerView,{width:Display.w1(230),marginTop: Display.w1(12)}]}>
                    {
                        popupData && popupData != null && popupData != undefined ?
                            popupData.title &&  popupData.title != '' && popupData.image &&  popupData.image != '' ?
                                <View style={[{width:Display.w1(142),height:Display.w1(134),borderWidth:0.5,borderColor:'#e3e3e3',borderRadius:4,padding: Display.w1(5)}]}>
                                    {
                                        popupData.title &&  popupData.title != '' ?
                                            <TextView style={{color:'#323232', fontSize:10,marginTop: Display.w1(5)}} numberOfLines={1}>{popupData.title}</TextView> : null
                                    }
                                    {
                                        popupData.image &&  popupData.image != '' ?
                                            <View style={[styles.centerView,{marginTop: Display.w1(5)}]}>
                                                <ImageCache width={Display.w1(130)} height={Display.w1(100)} source={api.toSource(popupData.image)}/>
                                                {/*{*/}
                                                {/*    util.isVideo(mp4Url) ?*/}
                                                {/*        <View style={[styles.absolute]}>*/}
                                                {/*            <Image style={{width:Display.w1(60),height:Display.w1(60)}} source={require("../../../img/merchant/videoDefault.png")} ></Image>*/}
                                                {/*        </View> : null*/}
                                                {/*}*/}
                                            </View> : null
                                    }
                                </View> :
                                popupData.title &&  popupData.title != '' ?
                                    <TextView style={[{maxWidth: Display.w1(180),fontSize:16,color:'#323232',marginLeft:Display.w1(10)}]} numberOfLines={1}>{popupData.title}</TextView> :
                                    popupData.image &&  popupData.image != '' ?
                                        <View style={[styles.centerView,{marginTop: Display.w1(5)}]}>
                                            <ImageCache width={Display.w1(130)} height={Display.w1(100)} source={api.toSource(popupData.image)}/>
                                        </View> : null : null
                    }
                </View>
                {/*<TextInput*/}
                {/*    style={[styles.flex,{minHeight:Display.w1(28),maxHeight:120,marginTop:12,marginBottom:5, padding: 0,paddingTop:Platform.OS === "ios" ? 5:0,paddingBottom:0, paddingLeft:2,*/}
                {/*        borderRadius: 4,backgroundColor:'#F6F6F6'}]}*/}
                {/*    placeholder="  你想说什么"*/}
                {/*    maxLength={700}*/}
                {/*    textAlignVertical={'center'}*/}
                {/*    value={this.state.contentText}*/}
                {/*    onChangeText={(text) => {*/}
                {/*        this.setState({contentText:text});*/}
                {/*    }}*/}
                {/*    onBlur={(text) => {*/}

                {/*    }}*/}
                {/*    onFocus={(text) => {*/}

                {/*    }}*/}
                {/*    multiline={true}*/}
                {/*    blurOnSubmit={false}*/}
                {/*/>*/}
                <View style={styles.flex}></View>
                <View style={{width:Display.w1(248), height:1,backgroundColor:'#EEEEEE',marginTop: Display.w1(5)}}></View>
                <View style={[styles.line, styles.centerView]}>
                    <TouchableOpacity style={[styles.centerView, {width:viewWidth / 2, height:Display.w1(44)}]} onPress={cancelShow}>
                        <TextView style={{color:'#808080', fontSize:14}}>取消</TextView>
                    </TouchableOpacity>
                    <View style={{width:1, height:Display.w1(20),backgroundColor:'#EEEEEE'}}></View>
                    <TouchableOpacity style={[styles.centerView, {width:viewWidth / 2, height:Display.w1(44)}]} onPress={()=>{clickOnSend && clickOnSend()}}>
                        <TextView style={{color:global_mainColor.mainColor, fontSize:14}}>发送</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
}
ForwardShowView.propTypes = {
    data: PropTypes.object,
    keyBoardHeight: PropTypes.number,
    contentData: PropTypes.object,
    cancelShow: PropTypes.func,
    clickOnSend: PropTypes.func,
    sessionList: PropTypes.array,
    popupData: PropTypes.object,
}
ForwardShowView.defaultProps = {
    data: null,
    keyBoardHeight: 0,
    cancelShow: null,
    clickOnSend: null,
    contentData: null,
    sessionList: [],
    popupData: {},
}
