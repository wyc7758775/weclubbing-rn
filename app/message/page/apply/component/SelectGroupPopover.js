import {
    Dimensions,
    FlatList,
    Image,
    RefreshControl,
    TouchableOpacity,
    View
} from "react-native";
import React, {Component} from "react";
import PropTypes from "prop-types";
import PopupWindow from "../../../../component/PopupWindow";
import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import TextView from "../../../../component/TextView";
import press from "../../../../core/press";
import ApplyOfView from "../page/view/ApplyOfView";
import ImageCache from "../../../../component/ImageCache";
import api from "../../../../core/api";
import imApi
    from "../../../service";
import Toast
    from "react-native-root-toast";
import IMGroupHeadList
    from "../../../component/IMGroupHeadList";
import MessagePushServiceReceive
    from "../../../../noticemessege/MessagePushServiceReceive";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

const dismissKeyboard = require('dismissKeyboard');

export default class SelectGroupPopover extends Component<{}> {

    constructor(props) {
        super(props);

        const { showAlert } = this.props;

        this.state = {
            showAlert:showAlert,
            inputText:'',
            groupArr:[],
            ids:'',
            currentIndex: -1,
        };
        this.currentItem = null
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    openAlert =(data)=> {
        if (data && data.showAlert && data.ids && data.groups && data.groups.length > 0) {
            this.setState({groupArr:data.groups,showAlert:data.showAlert,ids:data.ids});
        }
    }

    onPressSure =()=> {
        const { selectedPressSure } = this.props;
        if (this.currentItem && this.currentItem.groupId && this.state.ids != '') {
            let params = {
                ids: this.state.ids,
                userId: api.d.user.id,
                groupId: this.currentItem.groupId,
                status: 1
            }
            imApi.postMultipleGroupsMerchantGroupApplyAudit(params,(data)=>{
                this.downAlert();
                if (selectedPressSure) {
                    selectedPressSure();
                }
                if (MessagePushServiceReceive) {
                    MessagePushServiceReceive.messageReq();
                }
                Toast.show("已同意入群申请", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            });
        }
        this.setState({showAlert:false});
    }

    downAlert =()=> {
        this.setState({showAlert:false});
    }

    selectedItem = (data) => {
        this.currentItem = data.item;
        this.setState({currentIndex:data.index})
    }

    flatListItem=(data)=>{
        let item = data.item;
        return(
            <View key={'id'+data.index} style={{marginTop:Display.w1(12)}}>
                <TouchableOpacity style={[styles.centerView,{backgroundColor:'#fbfbfb'}]} onPress={()=> {this.selectedItem(data)}}>
                    <View style={[styles.line,styles.centerView,{height:Display.w1(72),backgroundColor:'#ffffff',borderRadius: Display.w1(12)}]}>
                        <View style={[styles.line,styles.middle,{width:Display.w1(319),height:Display.w1(48),backgroundColor:'#ffffff'}]}>
                            <View style={{marginLeft:Display.w1(12)}}>
                                {
                                    this.state.currentIndex == data.index ?
                                        <Image source={require('../../../../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                                        :
                                        <Image source={require('../../../../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                                }
                            </View>
                            <View style={{marginLeft:Display.w1(10)}}>
                                <ImageCache width={Display.w1(48)} height={Display.w1(48)} source={api.toSource(item.headimg ? item.headimg : '')} borderRadius={8}/>
                            </View>
                            <View style={{marginLeft:Display.w1(10)}}>
                                <View style={[styles.center]}>
                                    <TextView numberOfLines={1} style={[styles.fontTitle16,{color:'#323232', maxWidth: Display.w1(168)}]}>{item.name ? item.name : ''}</TextView>
                                </View>
                            </View>
                        </View>
                    </View>
                    <View style={styles.flex}/>
                    <View style={[{width:'100%',height:1,backgroundColor:'#F1F2F5'}]}></View>
                </TouchableOpacity>
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    render() {
        return (
            <PopupWindow visible={this.state.showAlert} mOpacity={1} backgroundColor="transparent" onClose={this.downAlert}>
                <View style={[styles.centerView, {width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.6)'}]}>
                    <View style={[styles.middle, {
                        width:Display.w1(343),
                        height: Display.w1(549),
                        borderRadius:12,
                        backgroundColor:'#fbfbfb',
                        shadowColor: "rgba(0, 0, 0, 0.16)",
                        shadowOffset: {
                            width: 0,
                            height: 1
                        },
                        shadowRadius: 2,
                        shadowOpacity: 1,
                        elevation:5}]}>
                        <View style={[styles.centerView, {width:'100%', height: Display.w1(60)}]}>
                            <TextView style={[styles.fontTitle16,{color:'#27292B'}]}>{'选择加入的群'}</TextView>
                        </View>
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.groupArr}
                            keyExtractor={this._keyExtractor}
                            scrollEventThrottle={50}
                            showsVerticalScrollIndicator={false}
                            state={this.state}
                        />
                        <View style={[styles.line,styles.centerView,{width:'100%',height:Display.w1(68)}]}>
                            <TouchableOpacity style={[styles.centerView,{width:Display.w1(150),height:Display.w1(42),backgroundColor:'#F1F2F5',borderRadius:Display.w1(21)}]} onPress={this.downAlert}>
                                <TextView style={[styles.fontTitle15,{color:'#27292B'}]}>{'取消'}</TextView>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.centerView,{width:Display.w1(150),height:Display.w1(42),backgroundColor:'#2E6DFF',borderRadius:Display.w1(21),marginLeft:Display.w1(11)}]} onPress={press.onPress(this.onPressSure)}>
                                <TextView style={[styles.fontTitle15,{color:'#ffffff'}]}>{'确定'}</TextView>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </PopupWindow>
        );
    }
}

SelectGroupPopover.propTypes = {
    selectedPressSure:PropTypes.func,
}
SelectGroupPopover.defaultProps = {
    selectedPressSure:null,
}
