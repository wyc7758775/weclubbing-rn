import React,{Component} from 'react';
import PropTypes from 'prop-types';
import {View, ListView, Image, TouchableOpacity, Dimensions} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import press from "../core/press";
import ActionView from "./ActionView";
import TextView from "./TextView";
import Display from "../core/Display";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

const itemHeight = Display.w1(44);
const itemMarginBottom = Display.w1(8);
const itemMarginBottom1 = Display.w1(11);
const cutLineHeight = 1;

class SubsItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            bShow:this.props.bShow,
        };
    }

    static defaultProps = {
        data:null,
        index:0,
        onPress:null,
        onPressLong:null,
        bShow:true,
    };

    props : {
        data:any,
        index:PropTypes.number,
        onPress:PropTypes.func,
        onPressLong:PropTypes.func,
        bShow:PropTypes.bool,
    };

    render () {
        if (!this.props.data || !this.state.bShow) {
            return null;
        }

        return (
            <TouchableOpacity style={[styles.center, {
                backgroundColor: '#F6F7F8',
                width: Display.w1(124),
                height: Display.w1(44),
                borderRadius: 8,
                paddingLeft: Display.w1(10),
                marginRight: (this.props.index + 1) % 2 == 0 ? 0 : Display.w1(8),
                marginBottom: this.props.index - 2 < 0 ? itemMarginBottom1 : itemMarginBottom,
            }]}
                              onPress={press.onPress(this.props.onPress, this.props.data)}
                              onPressLong={this.props.onPressLong ? press.onPress(this.props.onPressLong, this.props.data.code) : null}
            >
                <TextView style={{fontSize:12, color:'#37424D'}}>{this.props.data.name}</TextView>
            </TouchableOpacity>
        )
    }
}

class TagGroupSubBar extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        title:"",
        source:null,
        titleSize:16,
        height:0,
        width:screenW * 0.8,
        titleFontWeight:undefined,
        data:undefined,
        onPressSelectAll:null,
    };

    props : {
        title:PropTypes.string,
        titleSize:PropTypes.number,
        source:any,
        height:PropTypes.number,
        width:PropTypes.number,
        titleFontWeight:PropTypes.string,
        data:any,
        onPressSelectAll:PropTypes.func,
    };

    render() {
        return (
                <View style={[styles.line, styles.middle, {width:this.props.width, height:this.props.height}]}>
                    {
                        this.props.source ?
                            <Image style={{width:Display.w1(20), height:Display.w1(20), marginRight:Display.w1(4), resizeMode:'contain'}} source={api.toSource(this.props.source)}/>
                            :null
                    }
                    <TextView style={[{fontSize:12, color:"#37424D"}]}>{this.props.title}</TextView>
                    <View style={[styles.flex]}/>
                    {
                        this.props.onPressSelectAll ?
                            <TouchableOpacity onPress={press.onPress(this.props.onPressSelectAll, this.props.data)}>
                                <TextView style={[{fontSize:this.props.titleSize, color:global_mainColor.mainColor,fontWeight:this.props.titleFontWeight}]}>{"全选"}</TextView>
                            </TouchableOpacity>
                            :
                            null
                    }
                </View>
        );
    }
};

export default class ScrollableTabBar extends Component {
    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
        this.refListViewAction = [];
        this.refListView = [];
        this.selectTagCode = [];
        this.pageLineSize = 2;

        this.bShowAll = false;
    }

    static defaultProps = {
        onPress:null,
        onPressLong:null,
        data:null,
        select:null,
        bShowSelectAll:false,
        titleBarHight:40,
    };

    props : {
        onPress:PropTypes.func,
        data:any,
        select:PropTypes.func,
        bShowSelectAll:PropTypes.bool,
        onPressLong:PropTypes.func,
        titleBarHight:PropTypes.number,
    };

    componentDidMount(){
        this.timer = setTimeout(() => {
            for (var i = 0; i < this.refListView.length; i++){
                this.refListView[i].setState({bShow:true});
            }
            this.bShowAll = true;
            this.timer && clearTimeout(this.timer);
            this.timer = null;
        }, 700);
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    getSubsViewHeight = (lineNum) => {
        return this.props.titleBarHight + itemHeight * lineNum + itemMarginBottom * (lineNum - 1) + itemMarginBottom1 + cutLineHeight;
    }

    selectTagsAll=(data)=>{
        if (!data || !data.subs){
            return;
        }
        var isAllSelect = true;
        for (var i = 0; i < data.subs.length; i++){
            var item = data.subs[i];
            var has = false;
            for (var j = 0; j < this.selectTagCode.length; j++){
                if (item.code == this.selectTagCode[j]){
                    has = true;
                    break;
                }
            }
            if (!has){
                //未勾选的勾选(全选)
                isAllSelect = false;
                this.selectTagCode.push(item.code);
            }
        }
        //全部取消
        if (isAllSelect){
            for (var i = 0; i < data.subs.length; i++){
                for(var j = 0; j < this.refListViewAction.length; j++) {
                    var item = this.refListViewAction[j];
                    if (item && item.props.data.code == data.subs[i].code){
                        item.setState({isCover:false});
                        for (var k = 0; k < this.selectTagCode.length; k++){
                            if (this.selectTagCode[k] == data.subs[i].code){
                                this.selectTagCode.splice(k, 1);
                                break;
                            }
                        }
                    }
                }
            }
        }else{
            //全部选择
            for (var i = 0; i < data.subs.length; i++) {
                for (var j = 0; j < this.refListViewAction.length; j++) {
                    var item = this.refListViewAction[j];
                    if (item && item.props.data.code == data.subs[i].code) {
                        item.setState({isCover: true});
                    }
                }
            }
        }
    }

    selectTag=(data)=>{
        if (this.props.onPress){
            this.props.onPress(data);
            return;
        }
        if (!this.props.bShowSelectAll){
            return;
        }

        var isSelect = false;
        var index = -1;

        //一个tag可能在多个大项中出现
        for(var i = 0; i < this.refListViewAction.length; i++) {
            var item = this.refListViewAction[i];
            if (item && item.props.data.code == data.code){
                var has = false;
                for (var j = 0; j < this.selectTagCode.length; j++){
                    if (this.selectTagCode[j] == data.code){
                        has = true;
                        index = j;
                        break;
                    }
                }
                if (!has){
                    //勾选
                    isSelect = true;
                    item.setState({isCover:true});
                }else{
                    //取消勾选
                    item.setState({isCover:false});
                }
            }
        }
        if (isSelect){
            this.selectTagCode.push(data.code);
        }else{
            this.selectTagCode.splice(index, 1);
        }
    }

    render() {
        let list = this.props.data && this.props.data.subs ? this.props.data.subs : [];
        var arr = [];
        this.refListViewAction = [];
        this.refListView = [];
        for(var i = 0; i < list.length; i++){
            var item = list[i];
            if(item.subs && item.subs.length > 0){
                for (var j = 0; j < item.subs.length; j++){
                    var itemSub = item.subs[j];
                    if (itemSub == null || itemSub.icons == null){
                        continue;
                    }
                    for (var k = 0; k < itemSub.icons.length; k++){
                        if (itemSub.icons[k].type == "icon"){
                            itemSub.icon = itemSub.icons[k].url;
                            break;
                        }
                    }
                }
                var ll = this.ds.cloneWithRows(item.subs);

                var lineNum = parseInt(item.subs.length / this.pageLineSize);
                var mo = parseInt(item.subs.length % this.pageLineSize);
                if (mo > 0){
                    lineNum += 1;
                }
                var viewHeight = itemHeight * lineNum + itemMarginBottom * (lineNum - 1) + itemMarginBottom1;
                let curLine = i;
                arr.push(
                    <View key={'g' + item.id} style={{paddingLeft:Display.w1(16), backgroundColor:'#FFFFFF', height:this.getSubsViewHeight(lineNum)}}>
                        <TagGroupSubBar key={'sb' + item.id} data={item} title={item.name} source={item.icon}
                                        width={Display.w1(255)} height={this.props.titleBarHight}
                                        onPressSelectAll={this.props.bShowSelectAll ? this.selectTagsAll : null}/>
                        <ListView style={{backgroundColor:'#ffffff'}} key={'l' + item.id} dataSource={ll}
                                  renderRow={(data, sectionId, rowId) => { return (
                                      <SubsItem
                                          data={data} index={rowId} onPress={this.selectTag} onPressLong={this.props.onPressLong}
                                          bShow={!(curLine > 2 && !this.bShowAll)}
                                          ref={(ref)=>{
                                              if (ref){
                                                  if (curLine > 2 && !this.bShowAll) {
                                                      this.refListView.push(ref);
                                                  }
                                                  this.refListViewAction.push(ref);
                                              }
                                          }}
                                      />
                                  ); }}
                                  removeClippedSubviews={false}
                                  enableEmptySections={true}
                                  contentContainerStyle={{borderWidth:0, flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:'100%',height:viewHeight}}
                                  scrollEnabled={false}
                                  initialListSize={24}/>
                        <View style={{height:cutLineHeight, backgroundColor:'#EEEEEE', width:Display.w1(255)}}/>
                    </View>
                );
            }
        }

        return (
            <View style={[styles.container]}>
                {arr}
            </View>
        );
    }
};
