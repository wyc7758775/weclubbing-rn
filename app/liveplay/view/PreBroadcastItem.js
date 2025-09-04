import React, {PureComponent} from "react";
import PropTypes, {any} from "prop-types";
import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import Toast from "react-native-root-toast";
import api from "../../core/api";
import Display from "../../core/Display";
import styles from "../../core/styles";
import TextView from "../../component/TextView";
import ImageCache from "../../component/ImageCache";
import PopupWindow from "../../component/PopupWindow";
import constant from "../../core/constant";
import DropDownMenu from "../../component/DropDownMenu";
import imUtil from "../../message/util/imUtil";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class PreBroadcastItem extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {
            selected:false,
            showPopup:false,
        };
    }

    render() {

        const { data , slectedIndex, itemIndex, onPress, popupDownMenu, recordScreenPlay } = this.props;
        if (data == '' || data == undefined || data == null){
            return null;
        }

        let file_bg = data.bgUrl ? data.bgUrl : '';
        let file_name = data.title ? data.title : '';
        let menuArr = ['删除'];
        let creationDate = '';
        if (data.beginTime) {
            creationDate = imUtil.timestampTransformDate(data.beginTime*1000);
        }
        let duration = '';
        if (data.duration){
            duration = imUtil.formatSeconds(data.duration);
        }
        return(
            <View style={[styles.centerView,{width:screenW,padding:Display.w1(16),paddingBottom: 0}]}>
                <View style={[styles.line,styles.flex,{backgroundColor:'#ffffff',padding:Display.w1(16),borderRadius:12}]}>
                    <View>
                        <ImageCache width={Display.w1(60)} height={Display.w1(60)} source={api.toSource(file_bg)} borderRadius={12}/>
                    </View>
                    <View style={[styles.flex,{marginLeft:Display.w1(8)}]}>
                        <View style={[styles.line,styles.middle,{width:'100%'}]}>
                            <TextView numberOfLines={1} style={[styles.fontTitle16,{maxWidth:Display.w1(200),marginTop:2}]}>{file_name}</TextView>
                            {/*<View style={styles.flex}/>*/}
                            {/*{*/}
                            {/*    slectedIndex == itemIndex ?*/}
                            {/*        <View style={[styles.centerView]}>*/}
                            {/*            <Image source={require("../image/icon_live_white_GIF.gif")} style ={{width:Display.w1(52),height:Display.w1(16)}}/>*/}
                            {/*        </View> : null*/}
                            {/*}*/}
                        </View>
                        <TextView numberOfLines={1} style={[styles.fontNomal12,{marginTop:12,color:'#A0A0A0',fontWeight:'500'}]}>{'开播：'+creationDate}</TextView>
                        <View style={styles.flex}/>
                        <View style={[styles.line,styles.middle,{width:'100%',marginTop:2}]}>
                            {/*<TextView style={[styles.fontNomal10]}>{creationDate}</TextView>*/}
                            <View style={styles.flex}/>
                            <TouchableOpacity style={[styles.centerView,{width:Display.w1(36),height:Display.w1(20),borderRadius:10,borderWidth:0.5,borderColor:global_mainColor.mainColor,marginRight:Display.w1(4)}]} onPress={()=>{recordScreenPlay && recordScreenPlay(data,itemIndex)}}>
                                <TextView style={[styles.fontBlue10,{fontWeight:'500'}]}>{'查看'}</TextView>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.centerView,{width:Display.w1(32),height:Display.w1(20)}]} onPress={()=>{
                                this.setState({showPopup:true});
                            }}>
                                <Image source={require("../image/icon_more_point.png")} style ={{width:Display.w1(12),height:Display.w1(12)}}/>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                {
                    this.state.showPopup ?
                        <PopupWindow visible={this.state.showPopup} mOpacity={1}
                                     backgroundColor="#40404030" onClose={()=>{this.setState({showPopup: false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={(num)=>{
                                    let text = menuArr[num];
                                    this.setState({showPopup: false},()=>{
                                        popupDownMenu && popupDownMenu(num,text,data);
                                    });
                                    this.setState({showPopup: false});
                                }} mText={menuArr} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        );
    }

}
PreBroadcastItem.propTypes = {
    data:PropTypes.object,
    itemIndex:PropTypes.number,
    onPress:PropTypes.func,
    slectedIndex:PropTypes.number,
    popupDownMenu:PropTypes.func,
    recordScreenPlay:PropTypes.func,
}
PreBroadcastItem.defaultProps = {
    data:null,
    itemIndex:0,
    onPress:null,
    slectedIndex:0,
    popupDownMenu:null,
    recordScreenPlay:null,
}
