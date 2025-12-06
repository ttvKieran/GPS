// AITestPanel.jsx - Panel to test real AI integration
import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Box,
  Alert,
  CircularProgress,
  Chip,
  Stack,
  Divider,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import {
  SmartToy,
  Send,
  Psychology,
  CheckCircle,
  Cancel
} from '@mui/icons-material';
import { enhanceTaskWithAI, getTaskSuggestions, isAIAvailable } from '../utils/aiService';

const AITestPanel = ({ currentEnergy = 7 }) => {
  const [testTask, setTestTask] = useState({
    title: 'Học React.js hooks và context',
    description: 'Tìm hiểu về useState, useEffect, useContext và xây dựng ứng dụng todo',
    type: 'study',
    priority: 'high',
    energyLevel: 'high'
  });
  
  const [aiResult, setAiResult] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const testAIEnhancement = async () => {
    setLoading(true);
    setError(null);
    setAiResult(null);
    
    try {
      console.log('Recomment AI with task:', testTask);
      
      const result = await enhanceTaskWithAI({
        ...testTask,
        currentContext: {
          currentEnergy,
          todayTasks: 5,
          completedToday: 2
        }
      });
      
      console.log('AI result:', result);
      setAiResult(result);
    } catch (err) {
      console.error('AI test error:', err);
      setError(err.message || 'AI test failed');
    } finally {
      setLoading(false);
    }
  };
 
  const testAISuggestions = async () => {
    setLoading(true);
    setError(null);
    setSuggestions([]);
    
    try {
      const mockTasks = [
        { title: 'Math homework', type: 'study', priority: 'high', energyLevel: 'high' },
        { title: 'Clean room', type: 'personal', priority: 'low', energyLevel: 'low' },
        { title: 'Read book', type: 'study', priority: 'medium', energyLevel: 'medium' }
      ];
      
      const result = await getTaskSuggestions(currentEnergy, mockTasks);
      console.log('AI suggestions result:', result);
      
      if (result.success) {
        setSuggestions(result.suggestions);
      } else {
        setError('Failed to get AI suggestions');
      }
    } catch (err) {
      console.error('AI suggestions error:', err);
      setError(err.message || 'AI suggestions failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
          <SmartToy color="primary" />
          AI Integration Panel
          {isAIAvailable() ? (
            <Chip label="AI Active" color="success" size="small" />
          ) : (
            <Chip label="AI Fallback" color="warning" size="small" />
          )}
        </Typography>

        <Alert severity={isAIAvailable() ? "success" : "warning"} sx={{ mb: 3 }}>
          <Typography variant="body2">
            {isAIAvailable() ? 
              "✅ Gemini AI " : 
              ""
            }
          </Typography>
        </Alert>

        {/* Nhập Task */}
        <Box mb={3}>
          <Typography variant="subtitle2" gutterBottom>
            Task Details
          </Typography>
          <TextField
            fullWidth
            label="Task Title"
            value={testTask.title}
            onChange={(e) => setTestTask({...testTask, title: e.target.value})}
            margin="dense"
          />
          <TextField
            fullWidth
            label="Description"
            value={testTask.description}
            onChange={(e) => setTestTask({...testTask, description: e.target.value})}
            margin="dense"
            multiline
            rows={2}
          />
          
          <Stack direction="row" spacing={2} mt={2} sx={{justifyContent: 'center'}}>
            <Button
              variant="contained"
              startIcon={<Psychology />}
              onClick={testAIEnhancement}
              disabled={loading}
            >
              AI Enhancement
            </Button>
            
            <Button
              variant="outlined"
              startIcon={<Send />}
              onClick={testAISuggestions}
              disabled={loading}
            >
              AI Suggestions
            </Button>
          </Stack>
        </Box>

        {/* Loading */}
        {loading && (
          <Box display="flex" alignItems="center" justifyContent="center" py={3}>
            <CircularProgress />
            <Typography sx={{ ml: 2 }}>
              {isAIAvailable() ? "Calling Gemini AI..." : "Generating smart response..."}
            </Typography>
          </Box>
        )}

        {/* Error Display */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="body2">
              <strong>Error:</strong> {error}
            </Typography>
          </Alert>
        )}

        {/* AI Enhancement Results */}
        {aiResult && (
          <Box mb={3}>
            <Typography variant="subtitle2" gutterBottom>
              AI Enhancement Result
            </Typography>
            
            <Alert severity={aiResult.success ? "success" : "error"} sx={{ mb: 2 }}>
              {aiResult.success ? (
                <CheckCircle sx={{ mr: 1 }} />
              ) : (
                <Cancel sx={{ mr: 1 }} />
              )}
              {aiResult.success ? "AI Enhancement Successful!" : "Enhancement Failed"}
            </Alert>

            {aiResult.success && aiResult.enhancedTask && (
              <Box>
                <Typography variant="body2" paragraph>
                  <strong>Optimized Description:</strong><br />
                  {aiResult.enhancedTask.description || aiResult.enhancedTask.optimizedDescription}
                </Typography>
                
                {aiResult.enhancedTask.breakdown && (
                  <Box mb={2}>
                    <Typography variant="body2" gutterBottom>
                      <strong>Task Breakdown:</strong>
                    </Typography>
                    <List dense>
                      {aiResult.enhancedTask.breakdown.map((step, index) => (
                        <ListItem key={index} disablePadding>
                          <ListItemText primary={step} />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}

                {aiResult.enhancedTask.energyOptimization && (
                  <Typography variant="body2" paragraph>
                    <strong>Energy Optimization:</strong><br />
                    {aiResult.enhancedTask.energyOptimization}
                  </Typography>
                )}

                {aiResult.aiSuggestions && aiResult.aiSuggestions.length > 0 && (
                  <Box>
                    <Typography variant="body2" gutterBottom>
                      <strong>AI Suggestions:</strong>
                    </Typography>
                    {aiResult.aiSuggestions.map((suggestion, index) => (
                      <Chip
                        key={index}
                        label={suggestion}
                        variant="outlined"
                        size="small"
                        sx={{ mr: 1, mb: 1 }}
                      />
                    ))}
                  </Box>
                )}
              </Box>
            )}
          </Box>
        )}

        {/* AI Suggestions Results */}
        {suggestions.length > 0 && (
          <Box>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" gutterBottom>
              AI Task Suggestions for Energy Level {currentEnergy}/10
            </Typography>
            
            <List>
              {suggestions.map((suggestion, index) => (
                <ListItem key={index} disablePadding>
                  <ListItemText 
                    primary={`${index + 1}. ${suggestion}`}
                    secondary="Based on your current energy level"
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        )}


      </CardContent>
    </Card>
  );
};

export default AITestPanel;