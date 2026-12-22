import unittest
from bloom import Bot, parse_post

class Test(unittest.TestCase):
    def setUp(self):
        self.calls=[]
        def mock(method,**kw):
            self.calls.append((method,kw))
            return {'message_id':48}
        self.bot=Bot(':memory:',mock,2,'@test_channel')
        self.event={'update_id':5,'message':{'chat':{'type':'private'},'from':{'id':7,'username':'flower_demo'},'caption':'Пионы | 18300 | Медеуский','photo':[{'file_id':'f'}]}}
        self.bot.handle(self.event)
    def test_all(self):
        self.bot.handle(self.event)
        self.assertEqual(len(self.calls),2)
        self.assertEqual(self.bot.action(7,'ok:5'),'Нет доступа')
        self.bot.action(2,'ok:5')
        self.bot.action(2,'ok:5')
        self.assertEqual(len([c for c in self.calls if c[1]['chat_id']=='@test_channel']),1)
        self.assertEqual(self.bot.action(8,'sold:5'),'Нет доступа')
        self.bot.action(7,'sold:5')
        self.assertEqual(self.calls[-2][0],'editMessageCaption')
        self.assertEqual(self.bot.action(7,'sold:5'),'Уже обработано')
    def test_reject(self):
        self.bot.action(2,'no:5')
        self.assertEqual(self.bot.action(2,'ok:5'),'Уже обработано')
        self.assertRaises(ValueError,parse_post,'Розы | -100 | район','user')
