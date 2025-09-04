/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Platform, DeviceEventEmitter} from "react-native";

import Toast from "react-native-root-toast";

import press from "../core/press";
import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import VideoCache from "../component/VideoCache";
import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";
import ProductUpdateSellToAgent from "../channel/ProductUpdateSellToAgent.js";
import MerchantsChannelRelevantOnSale from "../channel/ChannelSourceManagement/MerchantsChannelRelevantOnSale";
//import AnalyticsUtil from "../AnalyticsUtil";
import constant
    from "../core/constant";

//仓储(货源)item
class LiveManagementItem extends Component<{}> {
    constructor(props) {
        super(props);

        this.state = {
            bShowMore:false,
            data:this.props.data ? this.props.data : null,
        };
    }

    static defaultProps = {
        data:null,
        itemType:'list', //list, mgr
        onPressDel:null,
        selectedIndex:0,
        index:0,
        pageType:0,
        onPressShowMore:null,
        onPressEdit:null,
        onPressStatus:null,
        onPressSelectEdit:null,
        bIsEdit:false,
        slected:false,
        merchantData:null,
        permissionCode:null,
        go_back_key:null,
    };

    props : {
        data:any,
        itemType:PropTypes.string,
        selectedIndex:PropTypes.number,
        index:PropTypes.number,
        pageType:PropTypes.number,
        onPressDel:PropTypes.func,
        onPressShowMore:PropTypes.func,
        onPressEdit:PropTypes.func,
        onPressStatus:PropTypes.func,
        onPressSelectEdit:PropTypes.func,
        bIsEdit:PropTypes.bool,
        slected:PropTypes.bool,
        merchantData:any,
        permissionCode:PropTypes.string,
        go_back_key:PropTypes.string,
    };

    shouldComponentUpdate(nextProps, nextState) {
        if (nextProps.bIsEdit) {
            this.state.bShowMore = false;
        }
        return true;
    }

    openDetail = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{data:this.state.data,permissionCode:this.props.permissionCode}});
        this.hideShowMore();
    }

    hideShowMore = () => {
        this.setState({bShowMore:false});
    }

    btnDel = () => {
        if (this.props.onPressDel && this.state.data) {
            this.props.onPressDel(this.state.data.code);
            this.setState({bShowMore:false});
            //操作埋点
            //AnalyticsUtil.eventCount('productMgr_finish');
        }
    }



    btnSlectedEdit = () =>{
        if (this.props.onPressSelectEdit) {
            this.props.onPressSelectEdit();
        }
    }

    render() {

        let data = this.state.data;
        if (!data) {
            return null;
        }
        //onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}
        return(
            <View style={[styles.line,styles.middle,{height: 52,
                width: constant.WINDOW.width,
                marginLeft:Display.w1(6),
                marginRight:Display.w1(6),
                padding: 10,
            }]}>
                {
                    data.headimg ?
                        <ImageCache thumbnailRatio={1.2} width={Display.w1(32)} height={Display.w1(32)} borderRadius={Display.w1(32/2)} source={api.toSource(data.headimg)} />
                        :
                        null
                }
                <View style={[styles.line,{marginLeft:Display.w1(10),maxWidth:Display.w1(200)}]}>
                    <TextView style={{color:"#637481", fontSize:14}} numberOfLines={2}>{data.nickname ? data.nickname : ''}</TextView>
                    {/*<TextView style={{color:"#a9a9a9", fontSize:14,marginLeft:10}}>{groupType}</TextView>*/}
                </View>
                <View style={styles.flex}/>
                <View style={{marginRight:Display.w1(16)}}>
                {
                    this.props.pageType == 1 ?
                        <View>
                            {
                                this.props.bIsEdit?
                                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(50),height:Display.w1(50)}]} onPress={press.onPress(this.btnSlectedEdit)}>
                                        {
                                            this.props.slected ?
                                                <Image source={require('../img/huanxinIM/live_mange_choice.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                                                :
                                                <Image source={require('../img/merchant/dotUnselect.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                                        }
                                    </TouchableOpacity>
                                    :
                                    <View style={{width:Display.w1(15)}}/>
                            }
                        </View>
                        :
                        <View>
                            {
                                this.props.bIsEdit?
                                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(40),height:Display.w1(50)}]} onPress={press.onPress(this.btnSlectedEdit)}>
                                        {
                                            this.props.selectedIndex == this.props.index ?
                                                <Image source={require('../img/huanxinIM/live_mange_choice.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                                                :
                                                <Image source={require('../img/merchant/dotUnselect.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                                        }
                                    </TouchableOpacity>
                                    :
                                    <View style={{width:Display.w1(15)}}/>
                            }
                        </View>
                }
                </View>
            </View>
        );
    }

}

export default LiveManagementItem;
