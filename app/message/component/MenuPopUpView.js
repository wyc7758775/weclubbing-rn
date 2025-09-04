import React, {PureComponent} from "react";
import {MenuProvider, Menu, MenuTrigger, MenuOptions, renderers,MenuOption} from "react-native-popup-menu";
import PropTypes, {any} from "prop-types";
import {
    TouchableHighlight,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
const { SlideInMenu, NotAnimatedContextMenu, Popover, MenuOutside } = renderers;
export default class MenuPopUpView extends PureComponent {
    constructor(props) {
        super(props);

        this.state = {

        };
    }

    render() {
        const {  menuData, children, onSelect, onPressMenu, disabledMenu, openMenu, onCloseMenu } = this.props;

        let menuArr = [];
        menuData.map((item,index)=>{
            menuArr.push(
                <MenuOption key={'menuKey'+index} value={1} style={[styles.centerView, {width:Display.w1(60), height:Display.w1(50)}]} onSelect={() => {onSelect && onSelect(item)}} >
                    <View >
                        <TextView style={[{fontSize:16,color:'#37424d',lineHeight:20}]}>{item.text}</TextView>
                    </View>
                </MenuOption>
            )
        });

        return(
            <Menu renderer={Popover} rendererProps={{ placement:'auto' }} onClose={()=>{ onCloseMenu && onCloseMenu() }}>
                <MenuTrigger
                    disabled={disabledMenu}
                    triggerOnLongPress={true}
                    onAlternativeAction={()=>{onPressMenu && onPressMenu()}}
                    onPress={()=>{ openMenu && openMenu() }}
                    customStyles={{
                        TriggerTouchableComponent: TouchableHighlight,
                        triggerTouchable: {
                            activeOpacity: 1,
                            underlayColor: 'transparent',
                        }
                    }}
                    close={()=>{ console.warn('quxiaole1') }}

                >
                    {children}
                </MenuTrigger>
                <MenuOptions customStyles={{optionsContainer:{borderRadius:8}}}>
                    <View style={styles.line}>
                        {menuArr}
                    </View>
                </MenuOptions>
            </Menu>
        );
    }
}
MenuPopUpView.propTypes = {
    data:PropTypes.object,
    children:any,
    onSelect:PropTypes.func,
    menuData:PropTypes.array,
    onPressMenu:PropTypes.func,
    disabledMenu:PropTypes.bool,
    openMenu:PropTypes.func,
    onCloseMenu:PropTypes.func,
}
MenuPopUpView.defaultProps = {
    data:null,
    children:null,
    onSelect:null,
    menuData:[],
    onPressMenu:null,
    disabledMenu:false,
    onCloseMenu:null,
    openMenu:null,
}
