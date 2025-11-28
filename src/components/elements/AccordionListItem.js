import React, { Component } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, LayoutAnimation, Platform, UIManager } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

export default class AccordionListItem extends Component {

  state = {
    expanded: false,
  }

  componentDidMount() {
    if (Platform.OS === 'android') {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }

  render() {
    return (
      <>
        <TouchableOpacity ref={this.accordian} style={[styles.row, { backgroundColor: this.props.backgroundcolor }]} onPress={() => this.toggleExpand()}>
          <Text style={[styles.title, { color: this.props.color === undefined ? '#FFFFFF' : this.props.color }, { fontSize: this.props.fontSize === undefined ? 14 : this.props.fontSize }, { flex: 1 }]}>{this.props.title}</Text>
          <Ionicons /* style={{ bottom: 8, left: 8, flex: 0.1 }} */ name={this.state.expanded ? 'chevron-up-circle-sharp' : 'chevron-down-circle-sharp'} size={30} color={this.state.expanded ? '#eee' : '#eee'} />
        </TouchableOpacity>
        <View style={styles.parentHr} />
        {
          this.state.expanded &&
          <View style={styles.child}>
            {this.props.children}
          </View>
        }
      </>
    )
  }

  toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    this.setState({ expanded: !this.state.expanded })
  }

}

const styles = StyleSheet.create({
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#eee',
  },
  row: {
    marginTop: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    //height: hp('10%'),
    paddingVertical: hp('2%'),
    paddingHorizontal: wp('5%'),
    //alignItems: 'center',
    borderRadius: 10
  },
  parentHr: {
    height: 1,
    color: 'white',
    width: '100%',
  },
  child: {
    backgroundColor: '#90AFC5',
    padding: hp('1%'),
    borderRadius: 10
  }
});
