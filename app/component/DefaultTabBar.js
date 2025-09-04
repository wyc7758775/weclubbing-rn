/**
 * @author YASIN
 * @version [React-Native Pactera V01, 2017/9/5]
 * @date 17/2/23
 * @description DefaultTabBar
 */
import React, {
    Component
} from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    ScrollView,
} from 'react-native';

import PropTypes from 'prop-types';
import press from '../core/press';
import styles from '../core/styles';
import TextView from "./TextView";
import Divider from './Divider'
import Display from '../core/Display'

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

export default class DefaultTabBar extends Component {

    static defaultProps = {
        onPress:null,
        data: null,
        itemHeight:Display.w1(48),
    }
    props : {
        onPress:PropTypes.func,
        data:PropTypes.any,
        itemHeight:PropTypes.number,
    };

    // 构造
    constructor(props) {
        super(props);
        this.state ={selectIndex:0};
        this.scrollView = null;
    }

    onChangeTabSelect = (index) => {
        if (index != this.state.selectIndex){
            this.setState({selectIndex:index});
            if (this.scrollView){
                var Height = index * this.props.itemHeight;
                this.scrollView.scrollTo(
                    {
                        y: Height,
                        animated: true,
                    }
                )
            }
        }
    }

    onSelectTab = (index) => {
        if (this.props.onPress){
            var oldIndex = this.state.selectIndex;
            this.setState({selectIndex:index});
            this.props.onPress(index, oldIndex);
            if (this.scrollView){
                var Height = index * this.props.itemHeight;
                this.scrollView.scrollTo(
                    {
                        y: Height,
                        animated: true,
                    }
                )
            }
        }
    }

    render(){
        var titleList = [];

        if (this.props.data){
            for (var i = 0; i < this.props.data.length; i++){
                var item = this.props.data[i];
                let num = i;
                let bIsBefore = this.state.selectIndex - 1 == num;
                let bIsNext = this.state.selectIndex + 1 == num;
                titleList.push(
                    <TouchableOpacity onPress={press.onPress(this.onSelectTab, num)} key={i}>
                        {
                            num == this.state.selectIndex ?
                                <View style={[styles.line, {backgroundColor:'#FFFFFF', height:this.props.itemHeight}]}>
                                    <View style={[styles.absolute, styles.centerView, {left:0, width:Display.w1(4), height:'100%'}]}>
                                        <View style={{width:'100%', height:Display.w1(24), backgroundColor:'#2E6DFF'}}/>
                                    </View>
                                    <View style={[styles.flex, styles.middle, styles.center]}>
                                        <TextView style={{fontSize:14, color:'#2E6DFF'}}>
                                            {item.name}
                                        </TextView>
                                    </View>
                                </View>
                                :
                                <View style={[styles.middle, styles.center, {
                                    backgroundColor: '#F6F6F6',
                                    height: this.props.itemHeight,
                                    borderTopRightRadius: bIsNext ? 8 : 0,
                                    borderBottomRightRadius: bIsBefore ? 8 : 0,
                                }]}>
                                    <TextView style={{fontSize:14, color:'#808080'}}>
                                        {item.name}
                                    </TextView>
                                </View>
                        }
                    </TouchableOpacity>
                );
            }
        }

        return(
            <ScrollView style={{width:Display.w1(88)}} showsVerticalScrollIndicator={false}
                ref={(ref) => {
                    this.scrollView = ref;
                }}
            >
                {titleList}
            </ScrollView>
        );
    }
}