import React, {
    Component,
    PureComponent
} from "react";
import styles from "../../core/styles";
import {
    FlatList,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import PropTypes, {any} from "prop-types";
import constant from "../../core/constant";
import DropDownMenu from "../../component/DropDownMenu";
import PopupWindow from "../../component/PopupWindow";
import api
    from "../../core/api";
import imApi
    from "../service";
import Toast
    from "react-native-root-toast";
import Display
    from "../../core/Display";
import ImageCache
    from "../../component/ImageCache";
import TextView
    from "../../component/TextView";
import press
    from "../../core/press";
import imUtil
    from "../util/imUtil";

export default class GroupsPopUpselected extends Component<{}> {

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
        if (data && data.showAlert && data.groups && data.groups.length > 0) {
            this.setState({groupArr:data.groups,showAlert:data.showAlert});
        }
    }

    downAlert =()=> {
        this.setState({showAlert:false});
    }

    selectedItem = (data) => {
        imUtil.pushGroupPage(data);
        this.downAlert();
        // this.currentItem = data.item;
        // this.setState({currentIndex:data.index});
    }

    flatListItem=(data)=>{
        let item = data.item;
        return(
            <View key={'id'+data.index} style={{marginTop:Display.w1(12)}}>
                <TouchableOpacity style={[styles.centerView,{backgroundColor:'#fbfbfb'}]} onPress={()=> {this.selectedItem(item)}}>
                    <View style={[styles.line,styles.centerView,{height:Display.w1(72),backgroundColor:'#ffffff',borderRadius: Display.w1(12)}]}>
                        <View style={[styles.line,styles.middle,{width:Display.w1(319),height:Display.w1(48),backgroundColor:'#ffffff'}]}>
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
                            <TextView style={[styles.fontTitle16,{color:'#27292B'}]}>{'选择进入的企业群'}</TextView>
                        </View>
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.groupArr}
                            keyExtractor={this._keyExtractor}
                            scrollEventThrottle={50}
                            showsVerticalScrollIndicator={false}
                            state={this.state}
                        />
                    </View>
                </View>
            </PopupWindow>
        );
    }
}
