import React, {Component} from "react";
import imUtil from "../../../util/imUtil";
import {
    Dimensions,
    FlatList,
    TouchableOpacity,
    View
} from "react-native";
import Display from "../../../../core/Display";
import styles from "../../../../core/styles";
import TextView from "../../../../component/TextView";
import AnimationCollapse from "../../../../component/animation/collapse";
import press from "../../../../core/press";
import PropTypes from "prop-types";

const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height
export default class GroupMemberScreening extends Component<{}> {

    constructor(props) {
        super(props);

        const { showAlert, arr } = this.props;

        this.state = {
            showAlert:showAlert,
            inputText:'',
            list:arr,
        };
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    openAlert =()=> {
        //this.setState({showAlert:true});
    }

    downAlert =()=> {
        //this.setState({showAlert:false});
    }

    selectedItem = (data) => {
        const { selectedBtn } = this.props;
        selectedBtn && selectedBtn(data)
    }

    flatListItem=(data)=>{
        let item = data.item;
        return(
            <View style={{width: screenW,}}key={'id'+data.index}>
                <TouchableOpacity style={[{width: screenW,backgroundColor:'#fbfbfb'}]} onPress={()=> {this.selectedItem(item)}}>
                    <View style={[styles.line,styles.middle,{height:Display.w1(72),backgroundColor:'#ffffff',marginLeft: Display.w1(12)}]}>
                        <TextView numberOfLines={1} style={[{fontSize:15,color:'#858C96', maxWidth: Display.w1(300)}]}>{item.title ? item.title : ''}</TextView>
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
        const { closePop, wrapHeight } = this.props;
        let topHeight = imUtil.navigationBarHeight() + Display.w1(44);
        return (
            <View style={[styles.absolute, { left: 0, top: topHeight }]}>
                <TouchableOpacity activeOpacity={1} style={[styles.absolute,{
                    width: screenW,
                    height: screenH,
                    backgroundColor: 'rgba(1, 1, 1, 0.6)',
                    top: 0,
                    left: 0}]} onPress={press.onPress(closePop)}>
                </TouchableOpacity>
                <AnimationCollapse wrapHeight={wrapHeight} isStart={true}>
                    <View style={[styles.middle, {
                        width: screenW,
                        borderBottomLeftRadius:12,
                        borderBottomRightRadius:12,
                        backgroundColor:'#fbfbfb',
                        shadowColor: "rgba(0, 0, 0, 0.16)",
                        shadowOffset: {
                            width: 0,
                            height: 1
                        },
                        shadowRadius: 2,
                        shadowOpacity: 1,
                        elevation:5}]}>
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            scrollEventThrottle={50}
                            showsVerticalScrollIndicator={false}
                            state={this.state}
                        />
                    </View>
                </AnimationCollapse>
            </View>
        );
    }
}

GroupMemberScreening.propTypes = {
    arr:PropTypes.array,
    closePop:PropTypes.func,
    selectedBtn:PropTypes.func,
    wrapHeight:PropTypes.number,
}
GroupMemberScreening.defaultProps = {
    arr:[],
    closePop:null,
    selectedBtn:null,
    wrapHeight:300,
}
