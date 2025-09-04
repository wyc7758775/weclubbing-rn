/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';

import {View,Image,TouchableOpacity,Platform} from "react-native";
import  Divider from './Divider';

import Display from '../core/Display';
import styles from '../core/styles';
import util from '../core/util';
import TextView from "./TextView";
import press from '../core/press';
import Dot from "./Dot";
import StatusBar from "./StatusBar";
import StatusBarAndroid from "./StatusBarAndroid";

class TitleBar extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.Height = 0;
    }

    static defaultProps = {
        titleHeight:44,
        leftView:null,
        titleView:null,
        rightView:null,
       // backgroundColor:'#F7F7F7',
        backgroundColor:'#FFFFFF',
        titleColor: '#37424d',
        dividerHeight:1,
        dividerColor:'#eeeeee',
        clilckSetCallback:null,
        bShowBottomLine:false,
        statusBarIsWhite:false,
    };

    props : {
        titleHeight:PropTypes.number,
        leftView:any,
        titleView:any,
        rightView:any,
        backgroundColor:any,
        dividerHeight:PropTypes.number,
        dividerColor:any,
        clilckSetCallback:PropTypes.func,
        bShowBottomLine:PropTypes.bool,
        statusBarIsWhite:PropTypes.bool,
    };

    checkView = (v, s) => {
        let vv = v;
        if(typeof v == 'string'){
            vv =
                <View style={[styles.middle,styles.center,{width:Display.w1(230)}]}>
                    <TextView numberOfLines={1} style={s}>{v}</TextView>
                </View>;
        }
        return vv;
    }

    checkTitleView = (v, s) => {
        const { titleColor } = this.props
        let vv = v;
        if(typeof v == 'string'){
            vv = <View>
                    <TextView numberOfLines={1} style={[{maxWidth:Display.w1(215), fontSize:18, color: titleColor, fontWeight:'400'}]}>{v}</TextView>
                </View>;
        }
        return vv;
    }

    onClilckSet = () => {
        if(this.props.clilckSetCallback){
            this.props.clilckSetCallback();
        }
    };
    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if (this.Height != height){
            this.Height = height;
        }
    }

    getHeight = () => {
        return this.Height;
    }

    render() {
        let padding = Display.w1(16);
        let titleView = this.checkTitleView(this.props.titleView);
        let leftView = this.checkView(this.props.leftView, [{padding:padding}]);
        let rightView = this.checkView(this.props.rightView, [{padding:padding}]);
        let titleHeight = Platform.OS === 'ios' ? this.props.titleHeight + util.iphoneStatusBarHeight() : this.props.titleHeight;
		return (
		    <View style={[{backgroundColor:this.props.backgroundColor}]} onLayout={this._onLayout}>
                <StatusBarAndroid isWhite={this.props.statusBarIsWhite}/>
                <View style={[styles.left0, styles.right0, {height:titleHeight}]}>
                    <StatusBar isWhite={this.props.statusBarIsWhite} backgroundColor={this.props.backgroundColor}/>
                    <View style={[styles.flex, styles.line, styles.center, styles.middle, {backgroundColor: this.props.backgroundColor}]}>
                        <View style={[styles.left0, styles.absolute, styles.line, styles.middle,styles.top0, styles.bottom0]}>
                            {leftView}
                        </View>
                        {titleView}
                        <View style={[styles.right0, styles.absolute, styles.line, styles.middle,styles.top0, styles.bottom0]}>
                            {this.props.clilckSetCallback ?
                                <TouchableOpacity onPress={press.onPress(this.onClilckSet)} style={[styles.item1]} activeOpacity={0.9}>
                                    <View style={[styles.line,styles.padding8]} ><Dot/><Dot/><Dot/></View>
                                </TouchableOpacity>
                                :
                                rightView
                            }
                        </View>
                    </View>
                    {
                        this.props.bShowBottomLine ?
                            <Divider height={this.props.dividerHeight} backgroundColor={this.props.dividerColor}/>
                            :null
                    }
                </View>
            </View>

		);
    }
}
export default TitleBar;
