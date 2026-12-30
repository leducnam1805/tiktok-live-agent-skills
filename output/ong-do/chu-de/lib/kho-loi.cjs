'use strict';

/**
 * Kho lời của ông đồ. Tất cả là SÁNG TÁC cho live này, không phải ca dao hay lời người xưa.
 * Vài câu mượn cách nói quen miệng như "nước chảy đá mòn", ông không nói là của ai.
 * Riêng nghĩa chữ trong KE lấy theo từ điển, xem source của mục đó ở chu.cjs.
 *
 * {ten}: người được tặng. {ai}: người được chúc, là vai được xin hộ ("con gái", "mẹ", "cả nhà"), tên người xem hoặc "bạn".
 *   Nên không viết "nhà {ai}" (thành "nhà cả nhà"), không mở câu bằng {ai} (chữ thường), không đoán tuổi hay nghề của {ai}.
 * CHU: phần chúc sau câu "Ông tặng Minh chữ An, nghĩa là yên ổn." do soan-loi.cjs ghép, nên không nhắc lại nghĩa.
 *   Mỗi câu một ý, tối đa 60 ký tự. Chữ đơn khoảng 10 câu, bức nhiều chữ khoảng 5 câu.
 * Không dùng: linh, ứng, phù hộ, hợp tuổi, chắc chắn, may mắn hơn, năm, con giáp, quà, xu. tests/kho-loi.test.js kiểm.
 */
const CHU = { // sáng tác
  an: [
    'Mong {ai} đi đâu cũng yên, về nhà có người chờ.',
    'Tối nay mong {ai} ngủ một giấc thật ngon.',
    'Mong cửa nhà ấm, bữa cơm nào cũng đủ mặt.',
    'Có chuyện gì rối, mong {ai} gỡ từng chút một.',
    'Ngoài kia ồn mấy, mong lòng {ai} vẫn lặng.',
    'Chúc {ai} mỗi sáng mở cửa thấy lòng nhẹ tênh.',
    'Mong những điều {ai} lo rồi cũng lắng xuống.',
    'Mệt thì nghỉ, ông mong {ai} đừng gắng quá.',
    'Mong {ai} luôn có một chỗ để tựa vào.',
    'Chúc {ai} sống chậm lại, thở đều, bớt vội.',
    'Treo chữ này lên, mong {ai} nhìn thấy là dịu lòng.',
    'Dù mưa gió ngoài hiên, mong trong nhà vẫn ấm.',
    'Chúc {ai} ngày bận rộn, tối về thảnh thơi.',
    'Ông mong {ai} ăn được, ngủ được, cười được.'
  ],
  phuc: [
    'Mong trong nhà lúc nào cũng có tiếng cười.',
    'Chúc {ai} gặp người tử tế trên mọi nẻo đường.',
    'Mong {ai} cho đi điều lành, nhận lại điều lành.',
    'Chúc bếp nhà luôn đỏ lửa, mâm cơm luôn đông.',
    'Mong {ai} thấy vui từ những chuyện nhỏ nhất.',
    'Ông mong {ai} có người thương, có người để thương.',
    'Chúc {ai} mở mắt ra đã thấy một ngày đẹp.',
    'Sống hiền với nhau, thế là nhà có phúc rồi.',
    'Mong tiếng trẻ, tiếng già trong nhà rộn ràng.',
    'Chúc {ai} giữ được nếp nhà ấm áp.',
    'Mong bạn bè, xóm giềng luôn quý mến {ai}.',
    'Chúc {ai} lúc khó có người đưa tay ra đỡ.',
    'Ông mong {ai} biết đủ, nên lòng luôn đầy.',
    'Mong việc tử tế {ai} làm hôm nay còn đẹp mãi.'
  ],
  hoa: [
    'Một câu nhịn nhau, mong nhà êm cả buổi.',
    'Mong {ai} nói lời nhẹ, nghe lời thương.',
    'Có giận thì mong tới bữa cơm là thôi.',
    'Chúc trong nhà trên bảo dưới nghe, dưới nói trên hiểu.',
    'Mong {ai} đi tới đâu, người ta quý tới đó.',
    'Chúc anh em đùm bọc, bát đũa có xô cũng không vỡ.',
    'Mong {ai} làm lành trước mà lòng vẫn vui.',
    'Mỗi người một tính, mong {ai} vẫn chung một mâm.',
    'Chúc {ai} giữ được nụ cười khi ý kiến khác nhau.',
    'Mong bữa cơm tối nào cũng rôm rả chuyện trò.'
  ],
  thuan: [
    'Mong {ai} bước ra ngõ là gặp đường quang.',
    'Chúc việc tới tay {ai} là gỡ được dần dần.',
    'Có khúc quanh thì mong {ai} đi chậm mà qua.',
    'Mong trên dưới một lòng, việc nặng hóa nhẹ.',
    'Chúc {ai} làm gì cũng có người chung tay.',
    'Gặp lúc nước ngược, mong {ai} vẫn bền tay chèo.',
    'Mong việc nhà, việc ngoài của {ai} đều êm.',
    'Chúc {ai} bắt đầu nhẹ nhàng, kết thúc gọn gàng.',
    'Ông mong {ai} bớt vấp, có vấp thì đứng dậy ngay.',
    'Mong hôm nay của {ai} trôi êm như nước xuôi dòng.'
  ],
  hieu: [
    'Mong {ai} nhớ gọi về nhà, nghe giọng nhau là vui.',
    'Một bữa cơm về ăn cùng cha mẹ đã là quý.',
    'Chúc {ai} còn nhiều dịp ngồi bên người thân.',
    'Người thân chỉ mong {ai} sống tử tế, bình yên.',
    'Lời thương người nhà, mong {ai} nói ra mỗi ngày.',
    'Rót cho cha mẹ chén nước, việc nhỏ mà ấm lòng.',
    'Mong {ai} giữ mãi tấm lòng biết ơn này.',
    'Biết nghĩ tới người sinh ra mình, ông quý lắm.',
    'Chúc trong nhà lớn thương nhỏ, nhỏ kính lớn.',
    'Đi xa mấy, mong {ai} vẫn nhớ đường về nhà.'
  ],
  to: [
    'Mong {ai} luôn nhớ mình từ đâu mà lớn lên.',
    'Cây có gốc, người có nhà, mong {ai} giữ lấy gốc.',
    'Chúc con cháu sum vầy, kể nhau nghe chuyện xưa.',
    'Mong nếp nhà được trao lại, đời sau còn nhớ.',
    'Rảnh rỗi, mong {ai} hỏi chuyện các cụ nhiều hơn.',
    'Biết ơn người đi trước, bước chân mình vững hơn.',
    'Mong họ hàng gần xa vẫn tìm về với nhau.',
    'Tấm ảnh cũ, câu chuyện cũ, mong {ai} giữ gìn.',
    'Chúc {ai} sống sao cho con cháu đời sau tự hào.',
    'Mong ngày giỗ, ngày Tết, nhà mình đông đủ.'
  ],
  tho: [
    'Mong {ai} tóc bạc rồi vẫn cười giòn.',
    'Chúc {ai} ăn ngon miệng, đi đứng nhẹ nhàng.',
    'Mong {ai} sáng dạo bộ, chiều ngồi uống trà.',
    'Chúc {ai} thấy con cháu quây quần đông vui.',
    'Mong {ai} biết thương lấy sức mình mỗi ngày.',
    'Bớt lo một chút, ngủ thêm một chút, {ai} nhé.',
    'Chúc {ai} như cây già bên đình, xanh hoài.',
    'Mong mỗi mùa hoa đào, ông lại được gặp {ai}.',
    'Ông râu bạc rồi, mong {ai} còn dẻo dai hơn ông.',
    'Mong {ai} có thật nhiều ngày thong thả.'
  ],
  hoc: [
    'Mong {ai} mỗi ngày biết thêm một điều hay.',
    'Chưa hiểu thì hỏi, ông mong {ai} đừng ngại.',
    'Chúc {ai} mở sách ra là thấy vui.',
    'Đi chậm mà đều, mong {ai} đừng bỏ dở.',
    'Mong {ai} sai một lần, nhớ được thật lâu.',
    'Chúc {ai} có thầy tốt, có bạn hiền.',
    'Mong {ai} học vì thích, không vì sợ.',
    'Trang nào khó, mong {ai} đọc lại thêm lần nữa.',
    'Mong đèn khuya của {ai} rồi thành trái ngọt.',
    'Học cũng cần nghỉ, mong {ai} nhớ ngủ đủ giấc.',
    'Có thi cử thì mong {ai} cứ bình tĩnh mà làm.',
    'Chúc {ai} giữ mãi cái tò mò của trẻ nhỏ.',
    'Điểm cao hay thấp, mong {ai} vẫn thương mình.',
    'Ông viết cả đời vẫn còn học, mong {ai} cũng vậy.'
  ],
  tri: [
    'Mong {ai} nghĩ kỹ rồi hẵng quyết.',
    'Chúc {ai} nghe nhiều phía, chọn điều phải.',
    'Gặp bài khó, mong {ai} tìm ra lối đi riêng.',
    'Mong {ai} biết điều mình chưa biết mà học thêm.',
    'Chúc đầu óc {ai} lúc nào cũng tỉnh táo.',
    'Mong {ai} đọc nhiều, đi nhiều, nghĩ sâu.',
    'Lúc rối nhất, mong {ai} vẫn nhìn ra đầu mối.',
    'Chúc {ai} dùng cái khôn để giúp người.',
    'Mong {ai} hỏi đúng câu, gặp đúng thầy.',
    'Chậm một nhịp mà sáng ra, ông mong {ai} nhớ vậy.'
  ],
  chi: [
    'Mong {ai} bình tĩnh, làm hết sức mình.',
    'Chúc {ai} chọn được đường và bền chân bước.',
    'Hôm nay mỏi thì nghỉ, mai mong {ai} đi tiếp.',
    'Mong {ai} nhớ vì sao mình bắt đầu.',
    'Núi cao đi từng bước, mong {ai} đừng nản.',
    'Chúc {ai} ngã một lần, đứng dậy một lần.',
    'Người ta nói gì, mong {ai} vẫn giữ điều mình tin.',
    'Mong {ai} đặt đích vừa tầm rồi nhích dần lên.',
    'Ngòi bút phải tì mới ra nét, mong {ai} gắng lên.',
    'Chúc {ai} đi tới cùng điều mình đã chọn.'
  ],
  dat: [
    'Mong công sức {ai} bỏ ra đều được đền đáp.',
    'Chúc {ai} tới được nơi mình hằng mong.',
    'Mong {ai} đi qua từng chặng, không chặng nào uổng.',
    'Việc lớn chia nhỏ, mong {ai} xong dần từng việc.',
    'Chúc {ai} tới đích rồi vẫn nhớ người đi cùng.',
    'Mong {ai} làm tới đâu, hiểu tới đó.',
    'Đường xa mấy, mong {ai} vẫn thấy hứng thú.',
    'Chúc {ai} được làm điều mình giỏi và mình thích.',
    'Mong cánh cửa {ai} đang gõ sẽ có người mở.',
    'Chưa tới thì là đang đi, mong {ai} đừng sốt ruột.',
    'Mong {ai} nhìn lại quãng đường mà mỉm cười.',
    'Chúc {ai} gặp thời thì làm, gặp khó thì học.',
    'Mỗi tuần một bước nhỏ, ông mong {ai} đi đều.',
    'Mong lúc {ai} về tới đích, có người đứng đợi.'
  ],
  minh: [
    'Mong lòng {ai} trong như trăng rằm.',
    'Chúc {ai} nhìn rõ đường, chọn đúng bạn.',
    'Đêm nào rồi cũng tới sáng, mong {ai} nhớ vậy.',
    'Mong {ai} thắp một ngọn đèn cho người đi sau.',
    'Chúc {ai} nói điều ngay, nghĩ điều rõ.',
    'Mong {ai} dọn góc bàn gọn, đầu óc cũng thoáng.',
    'Gặp chuyện mờ mịt, mong {ai} chậm lại mà nhìn.',
    'Chúc nụ cười của {ai} làm sáng cả căn nhà.',
    'Mong {ai} thấy cái hay của mình trước cái dở.',
    'Chúc {ai} mắt tinh, tay khéo, lòng ngay.'
  ],
  loc: [
    'Mong {ai} làm ra đồng nào, vui đồng ấy.',
    'Chúc cây {ai} trồng tới mùa thì có trái.',
    'Mong {ai} làm ăn ngay thẳng, khách quý khách tin.',
    'Đầu xuân cây nảy lộc, mong {ai} cũng vươn lên.',
    'Chúc {ai} có của để dành, có lòng để chia.',
    'Mong mồ hôi {ai} đổ xuống không uổng.',
    'Chúc {ai} mở hàng gặp khách dễ thương.',
    'Mong trong nhà đủ ăn, đủ mặc, đủ tiếng cười.',
    'Chúc {ai} được trả công xứng với sức mình.',
    'Mong {ai} tiêu biết nghĩ, để dành biết vui.',
    'Buôn có lúc vắng lúc đông, mong {ai} bền lòng.',
    'Chúc {ai} giữ chữ tín, khách quen còn quay lại.',
    'Mong bàn tay chăm chỉ của {ai} luôn có việc.',
    'Ông mong {ai} no ấm mà lòng vẫn thảnh thơi.'
  ],
  tai: [
    'Mong {ai} tìm ra điều mình làm giỏi nhất.',
    'Chúc nghề trong tay {ai} mỗi ngày thêm khéo.',
    'Giỏi mà khiêm nhường, mong {ai} giữ được vậy.',
    'Mong {ai} có chỗ để trổ hết ngón nghề.',
    'Chúc {ai} gặp người nhìn ra cái hay của mình.',
    'Khéo tay nhờ luyện, mong {ai} đừng ngại làm lại.',
    'Mong cái giỏi của {ai} giúp được nhiều người.',
    'Chúc {ai} dám thử việc mới, học nghề mới.',
    'Mong {ai} vừa có nghề, vừa có tâm.',
    'Ai cũng có một cái giỏi, mong {ai} tin điều đó.'
  ],
  thanh: [
    'Mong việc {ai} đang dở sẽ có ngày trọn vẹn.',
    'Chúc {ai} bắt tay vào là làm tới nơi.',
    'Mong {ai} gom từng việc nhỏ nên một việc lớn.',
    'Xây nhà từ viên gạch đầu, mong {ai} cứ đặt xuống.',
    'Chúc {ai} thử lần này chưa được, còn lần sau.',
    'Mong {ai} cuối ngày ngồi nghỉ mà thấy thỏa lòng.',
    'Chúc bạn hàng, đồng nghiệp đều nể cách {ai} làm.',
    'Mong {ai} có người góp sức lúc nước rút.',
    'Nóng vội dễ hỏng, ông mong {ai} làm kỹ từng khâu.',
    'Chúc điều {ai} ấp ủ sớm thành hình.'
  ],
  tin: [
    'Mong lời {ai} nói ra, ai nghe cũng yên lòng.',
    'Chúc khách tới một lần, nhớ {ai} mãi.',
    'Hẹn thì tới, hứa thì làm, mong {ai} giữ nếp ấy.',
    'Mất tiền còn làm lại được, mong {ai} giữ lấy lời.',
    'Chúc {ai} gặp bạn làm ăn cũng thật thà như mình.',
    'Mong cân đủ, hàng thật, khách của {ai} thương lâu.',
    'Làm không kịp thì báo, mong {ai} luôn rõ ràng.',
    'Chúc {ai} được người ta gửi gắm việc lớn.',
    'Mong {ai} tin mình trước, rồi người sẽ tin theo.',
    'Một lời hứa nhỏ, ông mong {ai} cũng nhớ.'
  ],
  can: [
    'Mong {ai} mỗi ngày một ít, lâu dần thành nhiều.',
    'Chúc {ai} dậy sớm có việc, tối về có niềm vui.',
    'Chăm mà biết nghỉ, ông mong {ai} giữ sức.',
    'Mong đôi tay chịu khó của {ai} được quý trọng.',
    'Chúc ruộng {ai} cày sâu, vườn {ai} xanh tốt.',
    'Nước chảy đá mòn, mong {ai} cứ đều tay.',
    'Mong {ai} làm việc nào ra việc nấy.',
    'Chúc {ai} thấy vui ngay lúc đang làm.',
    'Hôm nay gắng thêm chút, mong mai {ai} đỡ vất vả.',
    'Mực mài lâu mới đậm, mong {ai} bền tay.'
  ],
  duyen: [
    'Mong {ai} luôn được người thật lòng quý mến.',
    'Chúc {ai} gặp ai cũng nói chuyện được lâu.',
    'Thương mình trước đã, ông mong {ai} nhớ vậy.',
    'Đừng vội, mong {ai} cứ sống vui rồi hẵng tính.',
    'Mong người bên cạnh {ai} biết lắng nghe.',
    'Chúc {ai} giữ người thương bằng lòng tử tế.',
    'Duyên tới thì trân trọng, chưa tới thì cứ thảnh thơi.',
    'Mong {ai} cười nhiều lên, nụ cười dễ gần lắm.',
    'Người cũ hay người mới, mong {ai} được yên lòng.',
    'Chúc {ai} có người cùng uống trà, cùng ngắm mưa.'
  ],
  hy: [
    'Mong nhà có chuyện vui, cả xóm cùng cười.',
    'Chúc {ai} có tin lành để khoe với người thân.',
    'Mong tiếng cười của {ai} lan sang cả người bên.',
    'Trà pha rồi, ông muốn chung vui cùng {ai}.',
    'Chúc ngày trọng đại của nhà mình ấm áp, đủ đầy.',
    'Mong niềm vui hôm nay {ai} còn nhớ mãi.',
    'Vui thì cứ cười to lên, mong {ai} đừng ngại.',
    'Chúc hai họ thuận lòng, đôi trẻ thương nhau.',
    'Mong {ai} mỗi ngày nhặt được một chuyện vui.',
    'Niềm vui chia ra lại nhiều thêm, {ai} nhỉ.'
  ],
  nhan: [
    'Mong {ai} nhịn một câu, giữ được một nhà êm.',
    'Giận thì uống ngụm trà, mong {ai} rồi hẵng nói.',
    'Chúc {ai} đợi được tới lúc trái chín.',
    'Nhịn không phải thua, mong {ai} nhẹ lòng.',
    'Mong {ai} đếm chậm tới mười trước khi nóng giận.',
    'Chuyện gì chịu được thì cười, mong {ai} đỡ mệt.',
    'Chúc {ai} bền lòng qua khúc khó này.',
    'Nhịn vừa thôi nhé, ấm ức quá thì {ai} cứ nói ra.',
    'Mong {ai} kiên trì với điều đáng để đợi.',
    'Bút run thì dừng tay, lòng nóng mong {ai} cũng dừng.'
  ],
  duc: [
    'Mong {ai} sống sao để tối nằm xuống ngủ ngon.',
    'Chúc {ai} được nể vì cách sống, không vì chức cao.',
    'Mong {ai} để lại cho con cháu nếp sống đẹp.',
    'Giúp được ai thì giúp, mong {ai} vui vì điều đó.',
    'Chúc {ai} giữ lời ăn tiếng nói cho ấm lòng người.',
    'Không ai thấy, mong {ai} vẫn làm điều phải.',
    'Mong người ở gần {ai} cũng thành tốt lên.',
    'Chúc {ai} rộng lòng với người, nghiêm với mình.',
    'Có tài mà có nết, ông mong {ai} giữ cả hai.',
    'Trồng cây cho người sau hái, mong {ai} vui lòng.'
  ],
  tam: [
    'Mong {ai} làm việc gì cũng đặt lòng mình vào đó.',
    'Chúc {ai} giữ lòng trong giữa trăm điều bận.',
    'Thật lòng với người, mong {ai} gặp người thật lòng.',
    'Mong {ai} lắng xuống mà nghe mình muốn gì.',
    'Nấu bữa cơm cũng để tâm, mong {ai} thấy vui.',
    'Chúc trái tim {ai} ấm mà không mỏi.',
    'Mong {ai} thương người và cũng thương mình.',
    'Của ít lòng nhiều, mong {ai} cho đi mà vui.',
    'Chúc {ai} nghĩ điều lành, ngủ giấc ngon.',
    'Lòng ngay thì nét chữ đẹp, mong {ai} nhớ lời ông.'
  ],
  chinh: [
    'Mong {ai} đi đường thẳng, dù có xa hơn.',
    'Chúc {ai} thấy sai thì sửa, thấy đúng thì theo.',
    'Ai nói ra nói vào, mong {ai} vẫn vững lòng.',
    'Mong {ai} nói đúng điều mình nghĩ, nhẹ nhàng thôi.',
    'Chúc {ai} ngẩng đầu mà đi, lòng không vướng bận.',
    'Tờ giấy đặt ngay thì chữ mới ngay, {ai} ạ.',
    'Mong {ai} không vì lợi nhỏ mà quên lẽ phải.',
    'Chúc {ai} làm gương cho lớp nhỏ trong nhà.',
    'Khó mấy cũng mong {ai} không nói dối lòng.',
    'Mong bạn bè gặp chuyện là nghĩ tới {ai} đầu tiên.'
  ],
  'nhan-ai': [
    'Mong {ai} gặp người khó thì đưa tay ra.',
    'Chúc {ai} lấy điều hiền mà đối với nhau.',
    'Một ly nước cho người lạ, mong {ai} vẫn sẵn lòng.',
    'Mong {ai} nghĩ cho người mà không quên mình.',
    'Chúc tấm lòng của {ai} được người đời quý.',
    'Người có lúc lỡ lầm, mong {ai} mở lòng thứ tha.',
    'Mong {ai} dịu dàng với cả con mèo, ngọn cỏ.',
    'Chúc {ai} đi tới đâu, nơi đó ấm lên một chút.',
    'Bớt một lời chê, mong {ai} thêm một lời khen.',
    'Nghề nào cũng cần lòng thương, mong {ai} giữ lấy.'
  ],
  my: [
    'Mong {ai} thấy mình đẹp theo cách của mình.',
    'Đẹp nết thì đẹp lâu, ông mong {ai} giữ nết.',
    'Chúc {ai} nhìn đâu cũng ra điều đáng yêu.',
    'Mong {ai} cắm bình hoa nhỏ cho nhà thêm tươi.',
    'Chúc lời {ai} nói ra dịu như gió xuân.',
    'Mong {ai} làm gì cũng gọn gàng, tươm tất.',
    'Chúc {ai} giữ được nét duyên của riêng mình.',
    'Hoa đào nở rồi tàn, lòng tốt của {ai} còn mãi.',
    'Mong {ai} dành chút thì giờ cho điều mình thích.',
    'Chúc mỗi ngày của {ai} có một khoảnh khắc đáng nhớ.'
  ],
  trung: [
    'Mong {ai} một lòng với điều mình đã chọn.',
    'Chúc {ai} có người bạn đi cùng tới cuối đường.',
    'Trước mặt sao, sau lưng vậy, mong {ai} giữ thế.',
    'Mong {ai} làm trọn phần việc được giao.',
    'Lúc vui đông bạn, mong {ai} lúc khó cũng có bạn.',
    'Chúc tấm lòng son sắt của {ai} được trân trọng.',
    'Mong {ai} thật với người và thật với mình.',
    'Chúc người {ai} tin cũng tin {ai} như vậy.',
    'Đổi ý thì dễ, giữ lòng mới khó, mong {ai} bền.',
    'Ai nhờ việc gì, mong {ai} dốc lòng việc ấy.'
  ],
  dung: [
    'Mong {ai} run mà vẫn bước, thế là giỏi rồi.',
    'Chúc {ai} dám nhận lỗi, dám làm lại.',
    'Điều cần nói, mong {ai} đủ gan để nói.',
    'Mong {ai} bênh người yếu, đừng sợ người mạnh.',
    'Sợ thì cứ sợ, mong {ai} đi cùng nỗi sợ ấy.',
    'Chúc {ai} dám rời chỗ quen để lớn thêm.',
    'Dừng đúng lúc cũng là gan dạ, mong {ai} nhớ vậy.',
    'Nhờ người giúp cũng cần gan dạ, {ai} đừng ngại.',
    'Chúc {ai} giữ lòng bình thản trước chuyện lớn.',
    'Nét đầu tiên khó nhất, mong {ai} cứ đặt bút.'
  ],
  liem: [
    'Mong {ai} cầm đồng tiền nào cũng nhẹ lòng.',
    'Của mình thì giữ, của người thì trả, {ai} nhé.',
    'Mong {ai} đứng giữa lợi danh mà lòng không động.',
    'Nhà nhỏ mà lòng sạch, ông mong {ai} sống vậy.',
    'Chúc {ai} được tin giao cho chìa khóa, sổ sách.',
    'Rõ ràng chuyện tiền nong, mong {ai} giữ được bạn.',
    'Mong tiếng thơm của {ai} đi xa hơn tiền bạc.',
    'Chúc {ai} biết đủ thì dừng, biết thừa thì chia.',
    'Áo vải mà phẳng phiu, mong {ai} luôn tự trọng.',
    'Mong con cháu nhắc tới {ai} bằng lòng kính nể.'
  ],
  thien: [
    'Mong {ai} mỗi ngày làm một việc tốt nho nhỏ.',
    'Chúc {ai} hiền mà không yếu, tốt mà không dại.',
    'Mong {ai} nghĩ tốt cho người trước khi trách.',
    'Lời lành như chén trà ấm, mong {ai} rót cho nhau.',
    'Chúc {ai} gieo hạt nào cũng là hạt lành.',
    'Mong lòng tốt của {ai} gặp đúng người đúng lúc.',
    'Làm ơn rồi thì quên, mong {ai} nhẹ gánh.',
    'Chúc {ai} giữ được sự hồn hậu qua bao chuyện.',
    'Mong trẻ con, người già đều thích ở gần {ai}.',
    'Chúc {ai} đi xa vẫn nhớ điều lành đã nhận.'
  ],

  'binh-an': [
    'Mong {ai} sáng đi vui vẻ, tối về đủ mặt.',
    'Đường đông thì chậm lại, ông mong {ai} giữ mình.',
    'Chúc {ai} ngủ không giật mình, thức không vội vã.',
    'Mong điện thoại reo lên toàn tin lành từ nhà.',
    'Mong một ngày bình thường của {ai} cũng thật quý.',
    'Chúc {ai} trong lòng lặng sóng, ngoài sân đầy nắng.'
  ],
  'cat-tuong': [
    'Mong {ai} mở cửa ra là gặp chuyện dễ thương.',
    'Chúc {ai} nghe lời hay, gặp người tốt.',
    'Mong cành đào trước ngõ nở đúng hôm {ai} vui.',
    'Chúc nhà luôn sáng đèn, bếp luôn thơm mùi cơm.',
    'Ông mong {ai} gặp điều đẹp và nhận ra nó.',
    'Mong chuyện vui nối nhau ghé qua hiên nhà.'
  ],
  'an-khang': [
    'Mong {ai} ăn ngon, ngủ sâu, đi lại nhẹ nhàng.',
    'Chúc {ai} còn sức để làm điều mình thích.',
    'Mong {ai} nhớ uống nước, nhớ vươn vai, nhớ nghỉ.',
    'Chúc trong nhà già trẻ đều khỏe, nói cười rổn rảng.',
    'Đừng thức khuya quá, ông mong {ai} thương lấy mình.',
    'Mong {ai} sáng dậy thấy người khoan khoái.'
  ],
  'dang-khoa': [
    'Mong {ai} đọc kỹ đề rồi mới đặt bút.',
    'Chúc {ai} nhớ hết những gì đã ôn.',
    'Trước giờ làm bài, mong {ai} thở sâu một hơi.',
    'Kết quả ra sao, mong {ai} vẫn tự hào vì đã gắng.',
    'Câu dễ làm trước, câu khó để sau, {ai} nhé.',
    'Mong những đêm miệt mài của {ai} được đền đáp.'
  ],
  'tri-tue': [
    'Mong {ai} học rộng mà lòng vẫn khiêm nhường.',
    'Chúc {ai} thấy cây mà cũng thấy cả rừng.',
    'Mong {ai} biết lúc nào nên nói, lúc nào nên nghe.',
    'Đọc một trang, ngẫm một chút, mong {ai} thấm dần.',
    'Chúc {ai} lấy điều mình hiểu mà giúp người khác.',
    'Mong {ai} từng trải mà vẫn trong trẻo.'
  ],
  'thanh-cong': [
    'Mong {ai} gặt được điều mình đã gieo.',
    'Chúc {ai} vui cả lúc tới đích lẫn lúc đi đường.',
    'Mong {ai} có người để chia niềm vui khi xong việc.',
    'Hỏng thì làm lại, ông mong {ai} đừng bỏ cuộc.',
    'Chúc {ai} được làm việc mình tin là đúng.',
    'Mong {ai} lên cao vẫn nhớ những ngày đầu.'
  ],
  'hanh-phuc': [
    'Mong {ai} có người đợi cơm mỗi tối.',
    'Chúc {ai} giữ được lửa thương từ những việc nhỏ.',
    'Nắm tay nhau qua chợ cũng vui, mong {ai} nhớ vậy.',
    'Mong trong nhà lời thương nhiều hơn lời trách.',
    'Chúc {ai} được là chính mình bên người mình thương.',
    'Mong {ai} cười từ trong lòng cười ra.'
  ],
  'nhu-y': [
    'Mong điều {ai} ước hợp với sức {ai} làm.',
    'Chúc {ai} muốn điều lành và làm được điều lành.',
    'Có điều chưa tới, mong {ai} cứ thong thả đợi.',
    'Mong {ai} hiểu lòng mình thật sự cần gì.',
    'Chúc {ai} tính một đường, đi được một đường.',
    'Mong hôm nay {ai} gật đầu với chính mình.'
  ],

  'phong-dieu-vu-thuan': [
    'Mong ruộng vườn xanh tốt, nhà nhà no ấm.',
    'Chúc {ai} gieo đúng vụ, gặt đúng mùa.',
    'Mong người làm nông bớt nhìn trời mà lo.',
    'Chúc quê nhà của {ai} yên lành, cây trái sai cành.',
    'Mong trời đất hiền hòa, {ai} yên lòng làm lụng.',
    'Chúc thuyền ra khơi, thuyền về bến đều êm.'
  ],
  'xuat-nhap-binh-an': [
    'Mong {ai} đi tới nơi, về tới chốn.',
    'Treo trước cửa, chúc {ai} mỗi chuyến đi đều êm.',
    'Đi xe thì chậm thôi, nhà đang chờ {ai} đấy.',
    'Mong bước chân ra vui, bước chân về ấm.',
    'Chúc khách tới nhà cười, khách về nhà nhớ.',
    'Mong {ai} dù đi xa vẫn có đèn sáng đợi.'
  ],
  'tam-duong-khai-thai': [
    'Mong nắng xuân vào tới tận góc nhà.',
    'Chúc {ai} bỏ lại điều cũ, bắt đầu điều mới.',
    'Cây ngoài ngõ nảy mầm, mong {ai} cũng tươi mới.',
    'Chúc {ai} mặc áo mới, cười thật tươi.',
    'Rét rồi cũng ấm, mong {ai} đón xuân nhẹ nhàng.',
    'Chúc mùa xuân ở lại thật lâu trong mắt {ai}.'
  ],
  'phuc-tho-khang-ninh': [
    'Mong {ai} thong dong bên con cháu.',
    'Chúc các cụ trong nhà còn kể chuyện thật lâu.',
    'Mong {ai} ngày ba bữa ngon, đêm một giấc dài.',
    'Chúc {ai} tới tuổi nào cũng thấy tuổi ấy đẹp.',
    'Mong nhà có người già vui, trẻ nhỏ ngoan.',
    'Bốn điều một bức, ông mong {ai} giữ được lâu.'
  ],
  'kim-bang-de-danh': [
    'Mong {ai} vững bút, bình tĩnh làm bài.',
    'Chúc {ai} xứng với công đèn sách bấy lâu.',
    'Có tên hay chưa, mong {ai} vẫn yêu việc học.',
    'Mong {ai} ngày thi ngủ đủ, ăn no, lòng nhẹ.',
    'Chúc {ai} làm hết sức rồi thảnh thơi chờ tin.',
    'Mong thầy cô, người thân luôn ở bên {ai}.'
  ],
  'ma-dao-thanh-cong': [
    'Mong {ai} khởi đầu gọn gàng, đường đi thoáng đãng.',
    'Chúc {ai} chuẩn bị kỹ để bước vào là vững.',
    'Mong bạn đồng hành của {ai} đồng lòng, chung sức.',
    'Đi nhanh mà vẫn nhìn đường, ông mong {ai} nhớ.',
    'Chúc cửa hàng, công việc của {ai} khởi sắc.',
    'Đường dài cũng có quán nghỉ, mong {ai} giữ sức.'
  ],
  'bach-nien-hao-hop': [
    'Mong hai người còn nắm tay khi tóc đã bạc.',
    'Chúc đôi lứa giận chóng quên, thương nhớ lâu.',
    'Mong bữa cơm hai người lúc nào cũng nóng.',
    'Chúc người này mệt thì người kia đỡ một tay.',
    'Mong hai bên gia đình qua lại, ấm tình thông gia.',
    'Chúc lời hẹn hôm nay còn đẹp tới mai sau.'
  ],
  'van-su-nhu-y': [
    'Mong {ai} việc nhỏ xuôi, việc lớn cũng êm.',
    'Chúc {ai} mong điều hay, gặp điều hay.',
    'Mong {ai} bận mà vui, rảnh mà ấm.',
    'Việc gì chưa vừa lòng, mong {ai} cứ nhẹ nhàng.',
    'Chúc {ai} trong nhà êm ấm, ngoài ngõ rộng đường.',
    'Mong {ai} nhìn lại ngày qua mà thấy hài lòng.'
  ]
};

/**
 * Nhà có tang. {chu}: tên chữ. Câu đầy đủ, có {ten}. // sáng tác
 * Phải hợp cả khi người ta xin đích danh chữ khác, như Hỷ hay Đạt: không giải nghĩa chữ, không chúc vui.
 */
const TANG = [
  'Ông xin chia buồn cùng {ten}. Ông viết chữ {chu}, mong nhà mình nương tựa nhau.',
  'Ông nghe mà thương. Ông gửi {ten} chữ {chu}, xin chia buồn cùng gia đình.',
  'Ông cúi đầu chia buồn với {ten}. Ông viết chữ {chu} thay lời thăm hỏi.',
  'Ông chia buồn cùng {ten}. Ông viết chữ {chu} thật chậm, như ngồi lại với nhà mình một lúc.',
  'Ông chia buồn cùng {ten}. Ông gửi chữ {chu}, buồn thì cứ khóc cho nhẹ lòng.',
  'Ông xin gửi lời chia buồn tới {ten}. Đây là chữ {chu}, mong nhà mình giữ sức bên nhau.',
  'Ông chia buồn với {ten} và gia đình. Ông viết chữ {chu}, mong người ở lại được yên lòng.',
  'Người đi xa, tình thương còn đó. Ông chia buồn cùng {ten}, gửi nhà mình chữ {chu}.',
  'Ông biết lúc này khó nói gì cho đủ. Ông chia buồn cùng {ten}, gửi lại chữ {chu}.',
  'Xin chia buồn cùng {ten}. Ông viết chữ {chu}, mong {ten} có người thân ở cạnh.'
];

/** Người ốm: phần chúc sau câu tặng, tối đa 60 ký tự. Không hứa khỏi. // sáng tác */
const OM = [
  'Mong {ai} được nghỉ ngơi, lòng nhẹ bớt.',
  'Mong {ai} đêm nay ngủ được yên giấc.',
  'Mong {ai} có người thân ở bên, bớt thấy lo.',
  'Mong {ai} mỗi ngày thấy dễ chịu thêm một chút.',
  'Ăn chậm từng thìa thôi, mong {ai} giữ sức.',
  'Mong {ai} được thầy thuốc chăm chu đáo.',
  'Người chăm cũng nhớ nghỉ, ông thương cả nhà mình.',
  'Cứ từ từ, đừng vội, ông mong {ai} vững lòng.',
  'Ông viết nét thật êm, mong {ai} dịu lòng.',
  'Mong {ai} lúc mệt có nhiều người thương.'
];

/** Xin số: câu đầy đủ, có {ten}, {chu}, {nghia}. Không nói ra con số nào. // sáng tác */
const XIN_SO = [
  'Số thì ông không có. Ông tặng {ten} chữ {chu}, nghĩa là {nghia}, mong mình làm ăn vững tay.',
  'Ông chỉ có bút với mực, không có số. Tặng {ten} chữ {chu}, nghĩa là {nghia}.',
  'Chuyện số má ông chịu thôi. Ông tặng {ten} chữ {chu}, nghĩa là {nghia}, giữ tiền cho nhà nhé.',
  'Hỏi số thì ông lắc đầu. Ông viết cho {ten} chữ {chu}, nghĩa là {nghia}.',
  'Tiền mồ hôi mới quý, {ten} ạ. Ông không cho số, ông tặng chữ {chu}, nghĩa là {nghia}.',
  'Nghiên mực này chẳng có số nào đâu. Có chữ {chu} tặng {ten}, nghĩa là {nghia}.',
  'Ông thương nên không cho số. Tặng {ten} chữ {chu}, nghĩa là {nghia}, cho nhẹ đầu.',
  'Thôi đừng tìm số nữa, {ten} nhé. Ông tặng chữ {chu}, nghĩa là {nghia}.',
  'Ông già rồi, chỉ biết chữ, không biết số. Ông viết chữ {chu} tặng {ten}, nghĩa là {nghia}.'
];

/** Xem tuổi, bói, giải hạn: câu đầy đủ. // sáng tác */
const XEM_BOI = [
  'Ông không xem tuổi, chỉ biết viết. Ông tặng {ten} chữ {chu}, nghĩa là {nghia}.',
  'Chuyện bói toán ông không rành. Ông tặng {ten} chữ {chu}, nghĩa là {nghia}.',
  'Tuổi nào cũng quý, {ten} ạ. Ông tặng chữ {chu}, nghĩa là {nghia}.',
  'Ông viết chữ thôi, không đoán chuyện mai sau. Tặng {ten} chữ {chu}, nghĩa là {nghia}.',
  'Chữ của ông là lời chúc, không phải quẻ. Tặng {ten} chữ {chu}, nghĩa là {nghia}.',
  'Mai sau ra sao là ở tay mình. Ông tặng {ten} chữ {chu}, nghĩa là {nghia}.',
  'Ông không coi ngày, không coi tuổi. Ông viết cho {ten} chữ {chu}, nghĩa là {nghia}.',
  'Đừng lo chuyện hạn, {ten} nhé. Ông tặng chữ {chu}, nghĩa là {nghia}, cho yên lòng.',
  'Ông chỉ nhìn giấy, không nhìn tướng. Tặng {ten} chữ {chu}, nghĩa là {nghia}.'
];

/** Chữ chưa có trong kho, hoặc xin viết tên: câu đầy đủ. // sáng tác */
const CHUA_CO = [
  'Chữ đó ông chưa có. Ông tặng {ten} chữ {chu}, nghĩa là {nghia}.',
  'Chữ ấy ông chưa viết được, {ten} thông cảm. Ông tặng chữ {chu}, nghĩa là {nghia}.',
  'Ông lục tráp chưa thấy chữ đó. Có chữ {chu} tặng {ten}, nghĩa là {nghia}.',
  'Chữ này ông còn phải học thêm. Hôm nay tặng {ten} chữ {chu}, nghĩa là {nghia}.',
  'Ông không dám viết bừa chữ mình chưa rõ. Tặng {ten} chữ {chu}, nghĩa là {nghia}.',
  'Vốn chữ của ông chưa có chữ ấy. {ten} nhận giúp ông chữ {chu}, nghĩa là {nghia}.',
  'Ông xin khất {ten} chữ đó nhé. Ông viết chữ {chu} thay vào, nghĩa là {nghia}.',
  'Chữ {ten} hỏi, ông chưa có trong tay. Ông tặng chữ {chu}, nghĩa là {nghia}.',
  'Tiếc quá, ông chưa có chữ này. Ông đổi sang chữ {chu} cho {ten}, nghĩa là {nghia}.'
];

/**
 * Câu mở đầu trong khung thoại, theo cảm xúc. Tối đa 60 ký tự. // sáng tác
 * sad dùng cho cả nhà có tang và người ốm. plain dùng cho cả xin số, xem tuổi, nên không khen điều họ mong.
 */
const MO_DAU = {
  study: [
    'Chuyện thi cử à, để ông viết.',
    'Chuyện đèn sách, ông thích lắm.',
    'Học hành là quý. Đợi ông chấm mực.',
    'Sĩ tử đây rồi, ông trải giấy ngay.',
    'Ông cũng từng thức khuya học chữ đấy.',
    'Chuyện trường lớp hả, ông chấm mực đây.'
  ],
  love: [
    'Chuyện này ông hiểu mà.',
    'À, chuyện lòng. Để ông viết nhẹ tay.',
    'Ông già rồi, nhưng chuyện thương nhau ông vẫn nhớ.',
    'Nghe là ông tủm tỉm rồi đây.',
    'Chuyện hai người, ông viết cho thật mềm.',
    'Hoa đào nghe xong cũng cười kìa.'
  ],
  sad: [
    'Ông nghe rồi. Ông viết ngay.',
    'Ông hiểu. Ngồi xuống đây với ông.',
    'Ừ, ông nghe đây.',
    'Ông thương. Để ông viết chậm từng nét.',
    'Ông biết rồi. Uống ngụm trà ấm đã nhé.',
    'Có ông ngồi đây. Ông viết cho nhà mình.'
  ],
  plain: [
    'Để ông mài mực rồi viết.',
    'Ông trải giấy đây, đợi ông một chút.',
    'Rồi, ông chấm bút đây.',
    'Lại gần đây xem ông viết nào.',
    'Giấy đỏ có sẵn, ông viết liền.',
    'Ông nghe rồi, để ông vén tay áo đã.',
    'Mực vừa đậm, viết thôi.'
  ]
};

/** Lúc vắng: lời mời, đọc sau khoảng 40 giây. Không nhắc quà. // sáng tác */
const MOI = [
  'Ông mài mực xong rồi. Ai mong điều gì thì nói ông nghe.',
  'Giấy đỏ còn nhiều. Cả nhà muốn xin chữ gì nào?',
  'Ai có người sắp đi thi, nói ông viết cho một chữ.',
  'Trà còn ấm, chiếu còn rộng. Mời cả nhà ghé ngồi xem viết.',
  'Nhớ cha nhớ mẹ, muốn xin chữ cho cha mẹ thì nhắn ông nhé.',
  'Không biết chọn chữ nào thì cứ kể điều mình mong, ông chọn giúp.',
  'Muốn chữ An thì gõ xin chữ An, ông viết liền tay.',
  'Ông ngồi đây ngắm hoa đào, đợi người tới xin chữ.',
  'Ai mới mở hàng, mới nhận việc, ghé ông xin một chữ nào.',
  'Có chuyện trong lòng chưa biết nói với ai, thử xin ông một chữ.',
  'Bút ông chấm mực rồi, chữ tiếp theo viết cho ai đây?',
  'Ai cũng xin được chữ, cứ nhắn một câu là ông nghe.',
  'Xin chữ treo bàn học, treo trong bếp, chỗ nào ông cũng viết.',
  'Hôm nay cả nhà có chuyện gì vui, kể ông nghe với.'
];

/** Lúc vắng: kể nghĩa một chữ. Nghĩa theo từ điển ghi ở source trong chu.cjs, phần nhắn nhủ là sáng tác. */
const KE = [
  { id: 'nhan', text: 'Chữ Nhẫn là nhịn. Nhịn một chút cho nhà êm.' },
  { id: 'an', text: 'Chữ An là yên ổn. Có khi chỉ là tối về, thấy đèn nhà còn sáng.' },
  { id: 'phuc', text: 'Chữ Phúc là điều tốt lành. Có người đọc là Phước, vẫn là chữ ấy thôi.' },
  { id: 'tin', text: 'Chữ Tín là không sai lời hẹn. Hẹn uống trà cũng nên tới đúng giờ.' },
  { id: 'hieu', text: 'Chữ Hiếu là hết lòng với cha mẹ. Hôm nay cả nhà gọi về nhà chưa?' },
  { id: 'tam', text: 'Chữ Tâm là trái tim, cũng là tấm lòng. Viết chữ này, ông không dám vội.' },
  { id: 'minh', text: 'Chữ Minh là sáng, như trăng sáng, sao sáng. Lòng sáng thì nhìn đâu cũng rõ.' },
  { id: 'can', text: 'Chữ Cần là siêng năng. Mực mài lâu mới đậm, việc làm đều mới xong.' },
  { id: 'loc', text: 'Chữ Lộc là bổng lộc. Ngày xưa là phần vua ban cho các quan.' },
  { id: 'thien', text: 'Chữ Thiện là lành, trái với ác. Làm một việc tốt nhỏ cũng là thiện.' },
  { id: 'nhan-ai', text: 'Chữ Nhân là thương người. Thương người như thương chính mình.' },
  { id: 'dung', text: 'Chữ Dũng là can đảm. Dám xin lỗi trước cũng là can đảm đấy.' },
  { id: 'liem', text: 'Chữ Liêm là trong sạch, không tham. Của ai thì trả người nấy.' },
  { id: 'hoc', text: 'Chữ Học là học hỏi. Ông râu bạc rồi mà ngày nào cũng còn học.' },
  { id: 'hy', text: 'Chữ Hỷ là vui mừng. Song Hỷ là hai niềm vui tới cùng một lúc.' },
  { id: 'binh-an', text: 'Bình An là yên ổn, không có chuyện gì xảy ra. Nghe giản dị mà quý.' }
];

/** Tặng cả phòng, người trực bấm nút. gift đọc khi viết xong. // sáng tác */
const CA_PHONG = {
  tang: [
    { id: 'an', text: 'Ông viết một chữ tặng cả nhà mình đây.', gift: 'Chữ An, nghĩa là yên ổn, tặng cả nhà. Mong ai về nhà cũng thấy ấm.' },
    { id: 'phuc', text: 'Cả nhà ngồi gần lại, ông viết một chữ chung.', gift: 'Chữ Phúc, nghĩa là điều tốt lành. Ông tặng cả nhà, mong nhà nào cũng rộn tiếng cười.' },
    { id: 'hoa', text: 'Đông vui thế này, ông viết tặng mọi người một chữ.', gift: 'Chữ Hòa, nghĩa là hòa thuận, êm ấm. Mong cả nhà mình nhẹ lời với nhau.' },
    { id: 'tam', text: 'Chữ này ông không viết riêng cho ai, ông viết cho tất cả.', gift: 'Chữ Tâm, nghĩa là tấm lòng. Cảm ơn cả nhà đã ngồi lại với ông.' },
    { id: 'an-khang', text: 'Ông đổi tờ giấy lớn, viết tặng cả phòng một bức.', gift: 'Bức An Khang, nghĩa là yên ổn, mạnh khỏe. Ông mong cả nhà ăn ngon, ngủ ngon.' },
    { id: 'hanh-phuc', text: 'Mực đang đậm, ông viết cho cả nhà mình một bức nhé.', gift: 'Bức Hạnh Phúc, ông tặng cả nhà. Mong ai cũng có người để thương.' },
    { id: 'van-su-nhu-y', text: 'Ông viết bức bốn chữ, cả nhà xem ông đi nét nhé.', gift: 'Bức Vạn Sự Như Ý, nghĩa là mọi việc như ý. Ông chúc cả nhà lòng luôn nhẹ nhàng.' }
  ],
  chao: [
    { id: 'phuc', text: 'Chào cả nhà. Ông trải chiếu, mài mực rồi đây.', gift: 'Ông mở hàng bằng chữ Phúc, nghĩa là điều tốt lành, tặng cả nhà.' },
    { id: 'hoa', text: 'Ông đồ chào cả nhà. Hoa đào nở, giấy đỏ đã sẵn.', gift: 'Chữ đầu buổi là chữ Hòa, nghĩa là hòa thuận, êm ấm. Mời cả nhà ngồi chơi với ông.' },
    { id: 'thuan', text: 'Cả nhà tới rồi à, đợi ông thử ngòi bút đã.', gift: 'Ông thử bút bằng chữ Thuận, nghĩa là suôn sẻ, thuận hòa. Chúc cả nhà một buổi thật vui.' },
    { id: 'binh-an', text: 'Chào mọi người. Ấm chè vừa pha, ông ngồi vào chiếu đây.', gift: 'Bức Bình An tặng cả nhà trước tiên. Ai mong điều gì thì nhắn ông nhé.' }
  ],
  khep: [
    { id: 'an', text: 'Ông rửa bút nghỉ tay.', gift: 'Chúc cả nhà yên ấm, hẹn gặp lại.' },
    { id: 'tam', text: 'Mực cạn rồi, ông viết nốt một chữ rồi cuộn chiếu.', gift: 'Chữ Tâm, nghĩa là tấm lòng. Ông cảm ơn cả nhà đã ngồi cùng ông, hẹn buổi sau.' },
    { id: 'binh-an', text: 'Khuya rồi, ông viết bức cuối gửi cả nhà.', gift: 'Bức Bình An, chúc cả nhà ngủ ngon. Ông về đây.' },
    { id: 'an-khang', text: 'Tới giờ ông dọn nghiên mực. Còn một bức tặng cả nhà.', gift: 'Bức An Khang, nghĩa là yên ổn, mạnh khỏe. Cả nhà giữ sức, mai mốt lại ghé ông.' }
  ]
};

/** Cảm ơn quà phải trung tính: lúc này chưa biết người tặng có chuyện buồn hay không. {ten}, {qua}. // sáng tác */
const CAM_ON_QUA = [
  'Cảm ơn {ten} đã tặng {qua}. Ông viết cho {ten} ngay đây.',
  'Ông nhận {qua} của {ten} rồi, ông cảm ơn. Để ông trải giấy.',
  'Ông cảm ơn {ten}. Có {qua} đặt bên nghiên mực, ông viết đây.',
  'Được {ten} gửi {qua}, ông cảm ơn tấm lòng ấy.',
  'Ông thấy {qua} của {ten} rồi. Cảm ơn nhé, đợi ông chấm mực.',
  'Cảm ơn {ten} về {qua}. Ông viết từng nét cẩn thận cho {ten}.',
  'Ông xin nhận {qua}, cảm ơn {ten} đã nghĩ tới ông.',
  'Có {qua} của {ten} đây. Ông cảm ơn, ông lấy tờ giấy mới.'
];

const CAM_ON_TIM = [ // sáng tác
  'Cảm ơn cả nhà đã thả tim cho ông.',
  'Ông thấy tim bay lên rồi, ông cảm ơn mọi người.',
  'Tim đỏ như giấy của ông vậy. Cảm ơn cả nhà nhé.',
  'Cả nhà thương ông thế này, ông viết càng thích tay.',
  'Nhìn tim bay mà ông ấm cả lòng. Cảm ơn cả nhà.',
  'Ông già được thả tim, ngại quá. Cảm ơn mọi người.',
  'Ông gật đầu cảm ơn từng người đã thả tim nhé.'
];

const DAP_LOI_CHUC = [ // sáng tác
  'Ông cảm ơn. Ông cũng chúc nhà mình mạnh khỏe.',
  'Quý hóa quá, ông xin nhận lời chúc. Chúc lại nhà mình bình yên.',
  'Nghe câu chúc mà ông ấm lòng. Ông gửi lại lời chúc ấy cho cả nhà.',
  'Ông cảm ơn nhé. Mong nhà mình cũng ăn ngon ngủ yên.',
  'Được chúc thế này, ông viết khỏe tay hẳn. Cảm ơn nhà mình.',
  'Ông vuốt râu cười đây. Chúc nhà mình luôn đầm ấm.',
  'Ông cảm ơn tấm lòng ấy. Chúc nhà mình vui vẻ bên nhau.'
];

/** Người chỉ gõ "xin chữ": lời tặng kèm một câu mời lần sau nói rõ điều mong. */
const LAN_SAU = [
  'Lần sau kể điều mình mong, ông chọn chữ cho hợp.',
  'Lần tới nhắn thêm điều đang mong nhé.',
  'Mai mốt ghé lại, nói ông nghe chuyện mình mong.',
  'Bận sau cứ nói thẳng muốn chữ gì, ông viết đúng chữ ấy.',
  'Khi khác kể ông nghe chuyện nhà, ông lựa chữ hợp hơn.',
  'Lần sau xin cho ai thì nói ông biết với.'
];

/** Nghe như có chuyện nặng lòng mà không chắc là tang: lời nhẹ, không chia buồn, không chúc vui. */
const NANG_LONG = [
  'Có gì nặng lòng thì ngồi đây với ông một lát.',
  'Ông viết nét này thật khẽ, mong {ai} thấy ấm hơn.',
  'Chuyện khó rồi cũng có người cùng gánh, {ai} nhé.',
  'Hôm nay mong {ai} thương mình thêm một chút.',
  'Ông rót thêm chén trà, mong {ai} bớt chông chênh.',
  'Cứ thở chậm thôi, mong {ai} vững từng bước.'
];

module.exports = {
  LAN_SAU, NANG_LONG, CHU, TANG, OM, XIN_SO, XEM_BOI, CHUA_CO, MO_DAU, MOI, KE, CA_PHONG, CAM_ON_QUA, CAM_ON_TIM, DAP_LOI_CHUC };
