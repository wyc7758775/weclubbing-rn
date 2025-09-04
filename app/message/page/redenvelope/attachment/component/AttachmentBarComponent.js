import {
    Image,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";
import styles
    from "../../../../../core/styles";
import Display
    from "../../../../../core/Display";
import TextView
    from "../../../../../component/TextView";
import React
    from "react";

const AttachmentBarComponent = (props) => {

    function RenderItem(name, page, isTabActive, onPressHandler) {

        const textStyle = {
            fontSize: isTabActive ? 18 : 16,
            fontWeight: isTabActive ? 'bold' : 'normal',
            color: '#37424D'
        }

        const marginRight = page === 0 ? Display.w1(32) : 0

        return (
            <TouchableOpacity
                onPress={() => onPressHandler(page)}
                key={name}
                style={[styles.centerView, {
                    paddingTop: Display.w1(8),
                    marginRight: marginRight,
                    opacity: props.showAttachment ? 0 : 1
                }]}
            >
                <TextView style={textStyle}>
                    {name}
                </TextView>
                <View style={{
                    marginTop: Display.w1(6),
                    height: Display.w1(4),
                    width: Display.w1(20),
                    borderRadius: 5,
                    backgroundColor: isTabActive ? "#37424D" : "transparent"
                }} />
            </TouchableOpacity>
        )
    }

    return (
        <View style={[styles.line, styles.middle, styles.between, curStyles.wrap,{height: Display.w1(props.showAttachment ? 0 : 44)}]}>
            <View style={[styles.centerView,styles.line, styles.middle,{width:'100%'}]}>
                {
                    props.tabs.map((name, page) => {
                        const isTabActive = props.activeTab === page
                        global. globol_currentPageInClerk = props.activeTab
                        return RenderItem(name, page, isTabActive, props.goToPage)
                    })
                }
            </View>
        </View>
    )

}

export default AttachmentBarComponent

const curStyles = StyleSheet.create({
    wrap: {
        backgroundColor: '#fff',
        // paddingHorizontal: Display.w1(16)
    },
    iconBox: {
        width: Display.w1(20),
        height: Display.w1(20),
        tintColor: '#333333'
    },
    iconCard: {
        width: Display.w1(52), height: Display.w1(44)
    },
    behindBox: {
        width: Display.w1(104)
    }
})
